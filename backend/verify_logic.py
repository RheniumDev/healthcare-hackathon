import sys
import os

# Add current directory to path
sys.path.append(os.getcwd())

from main import recommend_hospital, RecommendRequest, Patient

# Mock request
req = RecommendRequest(
    location=[13.0586, 80.2642], # Near Marina Beach
    patients=[
        Patient(id=1, severity="critical", injury_type="head", blood_group="O+"),
        Patient(id=2, severity="moderate", injury_type="cardiac", blood_group="A+"),
        Patient(id=3, severity="stable", injury_type="general", blood_group=None)
    ]
)

try:
    response = recommend_hospital(req)
    print("Verification Success!")
    print(f"Assignments: {len(response.assignments)}")
    print(f"City Metrics: {response.city_metrics.dict()}")
    print(f"Sustainability Metrics: {response.sustainability_metrics.dict()}")
    for asgn in response.assignments:
        print(f"Patient {asgn.patient_id} -> {asgn.hospital} (Score: {asgn.score})")
except Exception as e:
    print(f"Verification Failed: {e}")
