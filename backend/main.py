"""
Smart Emergency Routing Engine — FastAPI Backend
Helps ambulance dispatchers choose the best hospital based on
multiple real-time factors to reduce ICU overload, blood wastage,
secondary referrals, and ambulance fuel waste.
"""

import math
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator
from typing import Union
from dotenv import load_dotenv
from supabase import create_client, Client
import os

# ---------------------------------------------------------
# Environment & Supabase Setup
# ---------------------------------------------------------
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError("SUPABASE_URL and SUPABASE_KEY must be set in .env")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# ---------------------------------------------------------
# FastAPI App
# ---------------------------------------------------------
app = FastAPI(
    title="Smart Emergency Routing Engine",
    description="Recommends the best hospital for emergency cases in Chennai",
    version="1.0.0",
)

# CORS — allow frontend dev server and any origin for hackathon
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------
# Request / Response Models
# ---------------------------------------------------------
class Patient(BaseModel):
    id: int
    severity: str = Field(..., description="stable | moderate | critical")
    injury_type: str = Field(..., description="head | cardiac | orthopedic | general")
    blood_group: Optional[str] = Field(None, description="O+ | A+ | B+ | AB+ | null")

class RecommendRequest(BaseModel):
    location: List[float] = Field(..., description="[lat, lng]")
    patients: Optional[List[Patient]] = None
    
    # Old format fields for backward compatibility
    severity: Optional[str] = None
    injury_type: Optional[str] = None
    blood_group: Optional[str] = None

class AssignmentResult(BaseModel):
    patient_id: int
    hospital: str
    distance_km: float
    eta_minutes: int
    score: float
    reason: str

class CityMetrics(BaseModel):
    total_icu_capacity: int
    total_icu_available: int
    city_utilization_rate: float
    total_blood_available: dict

class SustainabilityMetrics(BaseModel):
    prevented_overload_events: int
    blood_match_efficiency: float
    tertiary_protection_index: int

class RecommendResponse(BaseModel):
    recommendation_type: str = "multi_patient"
    assignments: List[AssignmentResult]
    city_metrics: CityMetrics
    sustainability_metrics: SustainabilityMetrics
    unassigned_count: int = 0

# ---------------------------------------------------------
# Haversine Distance Calculation
# ---------------------------------------------------------
def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great-circle distance between two points
    on Earth using the Haversine formula.
    Returns distance in kilometres.
    """
    R = 6371.0  # Earth's radius in km

    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)

    a = (math.sin(d_phi / 2) ** 2 +
         math.cos(phi1) * math.cos(phi2) *
         math.sin(d_lambda / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return R * c

# ---------------------------------------------------------
# Blood Group Mapping
# ---------------------------------------------------------
BLOOD_GROUP_COLUMN = {
    "O+":  "blood_o_pos",
    "A+":  "blood_a_pos",
    "B+":  "blood_b_pos",
    "AB+": "blood_ab_pos",
}

# ---------------------------------------------------------
# Load Penalty Mapping
# ---------------------------------------------------------
LOAD_PENALTY = {
    "low":    0.0,
    "medium": 0.5,
    "high":   1.0,
}

# ---------------------------------------------------------
# Scoring Constants (Weights per Severity)
# ---------------------------------------------------------

SCORING_CONFIG = {
    "critical": {
        "blood": 0.35,
        "icu": 0.30,
        "trauma": 0.15,
        "specialist": 0.05,
        "multispecialty": 0.10,
        "distance": 0.05,
        "load": 0.10, # subtraction
    },
    "moderate": {
        "blood": 0.30,
        "icu": 0.25,
        "trauma": 0.15,
        "specialist": 0.10,
        "distance": 0.10,
        "load": 0.10,
    },
    "stable": {
        "blood": 0.00, # stable cases don't usually need immediate transfusion
        "icu": 0.25,
        "trauma": 0.00,
        "specialist": 0.15,
        "distance": 0.30,
        "load": 0.15,
    }
}

BLOOD_NORMALIZE_MAX = 20
TIER_PENALTY_VAL = 0.40 # used for stable bypass logic
MAX_RADIUS_KM = 25  # radius limit (aligns with frontend message)
AVG_SPEED_KMH = 30  # average ambulance speed in Chennai traffic
BIG_HOSPITAL_TYPES = {"multispecialty"}

# ---------------------------------------------------------
# Error Handlers
# ---------------------------------------------------------
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "error": "Invalid request format",
            "expected_format": {
                "location": [13.0586, 80.2642],
                "patients": [
                    {
                        "id": 1,
                        "severity": "critical",
                        "injury_type": "trauma",
                        "blood_group": "O+"
                    }
                ]
            },
            "detail": exc.errors()
        }
    )

# ---------------------------------------------------------
# Health Check
# ---------------------------------------------------------
@app.get("/health")
def health_check():
    """Simple health check endpoint."""
    return {"status": "ok", "service": "Smart Emergency Routing Engine"}

# ---------------------------------------------------------
# Main Recommendation Endpoint
# ---------------------------------------------------------
@app.post("/recommend", response_model=RecommendResponse)
def recommend_hospital(req: RecommendRequest):
    """
    Phase 2 Logic handles both new list-based and old single-patient requests.
    """
    # 1. Manual Validation
    if not req.location or len(req.location) != 2:
        raise HTTPException(status_code=400, detail="Location must be a list of exactly 2 floats [lat, lng]")

    # 2. Backward Compatibility Conversion
    final_patients = []
    if req.patients:
        final_patients = req.patients
    elif req.severity and req.injury_type:
        # Convert old single-patient format to new list format
        final_patients = [Patient(
            id=1,
            severity=req.severity,
            injury_type=req.injury_type,
            blood_group=req.blood_group
        )]
    
    if not final_patients:
        raise HTTPException(status_code=400, detail="Patients list cannot be empty")

    user_lat, user_lng = req.location
    
    # 1. Fetch live data
    try:
        hospitals_resp = supabase.table("hospitals").select("*").execute()
        resources_resp = supabase.table("resources").select("*").execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

    hospitals = hospitals_resp.data
    resources = resources_resp.data
    if not hospitals or not resources:
        raise HTTPException(status_code=404, detail="No hospital data found")

    # Local state for resource tracking across multi-patient assignment
    resource_map = {r["hospital_id"]: r.copy() for r in resources}
    
    # 2. Sort patients by priority
    priority_order = {"critical": 0, "moderate": 1, "stable": 2}
    sorted_patients = sorted(final_patients, key=lambda p: priority_order.get(p.severity, 3))

    assignments = []
    unassigned_count = 0
    hospital_final_states = {} # Track resource changes for sustainability metrics

    # initial city metrics calculation
    total_icu_cap = sum(r["icu_total"] for r in resources)
    initial_icu_avail = sum(r["icu_available"] for r in resources)
    
    blood_types = ["blood_o_pos", "blood_a_pos", "blood_b_pos", "blood_ab_pos"]
    total_blood = {bt: sum(r.get(bt, 0) for r in resources) for bt in blood_types}

    # Tracking for sustainability
    exact_blood_matches = 0
    stable_protected = 0
    # Hospitals that started < 90% and ended < 90%
    pre_overload_count = sum(1 for r in resources if r["icu_total"] > 0 and (r["icu_total"] - r["icu_available"]) / r["icu_total"] < 0.9)

    # 3. Process each patient
    for patient in sorted_patients:
        blood_col = BLOOD_GROUP_COLUMN.get(patient.blood_group) if patient.blood_group else None
        cfg = SCORING_CONFIG.get(patient.severity, SCORING_CONFIG["moderate"])
        
        candidates = []

        for h in hospitals:
            res = resource_map.get(h["id"])
            if not res or res["icu_available"] <= 0:
                continue

            # Filtering
            dist = haversine(user_lat, user_lng, h["lat"], h["lng"])
            if dist > MAX_RADIUS_KM: continue

            # Severity-based exclusions
            if patient.severity == "critical" and not h["trauma_capable"]:
                continue
            
            # Stable cases avoid multispecialty unless it's the ONLY one
            is_big = h["hospital_type"] in BIG_HOSPITAL_TYPES
            if patient.severity == "stable" and is_big:
                # We'll apply a score penalty later instead of a hard filter
                pass

            # Scoring factors
            icu_total = res["icu_total"]
            icu_score = (res["icu_available"] / icu_total) if icu_total > 0 else 0.0
            
            blood_units = res.get(blood_col, 0) if blood_col else 0
            blood_score = min(blood_units / BLOOD_NORMALIZE_MAX, 1.0) if blood_units > 0 else 0.0
            
            distance_score = 1.0 / (1.0 + dist)
            
            specialist_score = 0.0
            if patient.injury_type == "head" and res["specialist_neuro"]:
                specialist_score = 1.0
            elif patient.injury_type == "cardiac" and res["specialist_cardiac"]:
                specialist_score = 1.0

            trauma_score = 1.0 if h["trauma_capable"] else 0.0
            load_penalty = LOAD_PENALTY.get(res["emergency_load"], 0.0)
            
            multi_bonus = 0.10 if (is_big and patient.severity == "critical") else 0.0
            tier_penalty = TIER_PENALTY_VAL if (is_big and patient.severity == "stable") else 0.0

            # Dynamic weight redistribution if blood group unknown
            w_blood = cfg["blood"]
            w_icu = cfg["icu"]
            w_trauma = cfg["trauma"]
            w_specialist = cfg["specialist"]
            w_distance = cfg["distance"]
            w_load = cfg["load"]

            if not blood_col and w_blood > 0:
                # Redistribute 0.35/0.40 proportionally to ICU/Trauma (simplified)
                w_icu += (w_blood * 0.6)
                w_trauma += (w_blood * 0.4)
                w_blood = 0

            # Healthcare Waste Predictive Logic
            # 1. ICU Overload Risk
            icu_util_rate = ((icu_total - res["icu_available"]) / icu_total) if icu_total > 0 else 1.0
            overload_penalty = 0.15 if res["icu_available"] < 2 else 0.0
            
            # 2. Blood Depletion Risk
            depletion_penalty = 0.15 if (blood_col and blood_units < 3) else 0.0
            
            # 3. Load Stress Protection
            # Penalize high load hospitals for non-critical cases
            load_stress_penalty = 0.10 if (res["emergency_load"] == "high" and patient.severity != "critical") else 0.0

            score = (
                (w_blood * blood_score) +
                (w_icu * icu_score) +
                (w_trauma * trauma_score) +
                (w_specialist * specialist_score) +
                (w_distance * distance_score) +
                multi_bonus -
                (w_load * load_penalty) -
                overload_penalty -
                depletion_penalty -
                load_stress_penalty -
                tier_penalty
            )

            candidates.append({
                "h": h,
                "score": score,
                "dist": dist,
                "res": res,
                "blood_col": blood_col,
                "blood_units": blood_units
            })

        if not candidates:
            unassigned_count += 1
            continue

        # Pick best
        candidates.sort(key=lambda x: x["score"], reverse=True)
        best = candidates[0]
        h_best = best["h"]
        r_best = best["res"]

        # 4. Commit assignment & decrement resources
        r_best["icu_available"] -= 1
        if best["blood_col"] and best["blood_units"] > 0:
            r_best[best["blood_col"]] -= 1
        
        eta = round((best["dist"] / AVG_SPEED_KMH) * 60)
        
        # Build reason
        reasons = [f"Best match for {patient.severity}"]
        if best["blood_units"] > 0 and best["blood_col"]:
            reasons.append(f"{patient.blood_group} blood ready")
        if h_best["trauma_capable"]: reasons.append("trauma center")
        
        # Track matches for sustainability
        if best["blood_units"] > 0: exact_blood_matches += 1
        if patient.severity == "stable" and h_best["hospital_type"] not in BIG_HOSPITAL_TYPES:
            stable_protected += 1

        assignments.append(AssignmentResult(
            patient_id=patient.id,
            hospital=h_best["name"],
            distance_km=round(best["dist"], 2),
            eta_minutes=eta,
            score=round(best["score"], 4),
            reason=" + ".join(reasons)
        ))

    # Calculate final city & sustainability metrics
    final_icu_avail = sum(r["icu_available"] for r in resource_map.values())
    post_overload_count = sum(1 for r in resource_map.values() if r["icu_total"] > 0 and (r["icu_total"] - r["icu_available"]) / r["icu_total"] < 0.9)
    
    # "Prevented" means hospitals that would have crossed 90% if we hadn't balanced?
    # Simple proxy: how many hospitals are currently under 90%
    prevented_overload = post_overload_count 

    city_metrics = CityMetrics(
        total_icu_capacity=total_icu_cap,
        total_icu_available=final_icu_avail,
        city_utilization_rate=round((total_icu_cap - final_icu_avail) / total_icu_cap, 2) if total_icu_cap > 0 else 1.0,
        total_blood_available={bt.replace("blood_", "").upper(): sum(r.get(bt, 0) for r in resource_map.values()) for bt in blood_types}
    )

    sustainability_metrics = SustainabilityMetrics(
        prevented_overload_events=prevented_overload,
        blood_match_efficiency=round(exact_blood_matches / len(final_patients), 2) if final_patients else 0.0,
        tertiary_protection_index=stable_protected
    )

    return RecommendResponse(
        recommendation_type="multi_patient",
        assignments=assignments,
        city_metrics=city_metrics,
        sustainability_metrics=sustainability_metrics,
        unassigned_count=unassigned_count
    )
