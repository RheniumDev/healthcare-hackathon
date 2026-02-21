Smart Emergency Routing Engine

Smart Emergency Routing Engine is a resource-aware hospital recommendation system designed to support ambulance dispatch decisions in urban environments such as Chennai. Instead of routing patients solely to the nearest hospital, the system ranks facilities using a transparent weighted scoring model based on ICU capacity, trauma capability, specialist availability, blood availability, ER load, and distance.

Scoring Model

Each hospital is evaluated using:

ICU availability (35%) — available / total ICU beds

Trauma capability (25%) — required for critical cases

Specialist availability (15%) — injury-specific match

Blood availability (10%) — required blood group present

Distance (10%) — inverse-distance weighting

ER load (−5%) — congestion penalty

Filters enforce a 20 km radius and restrict critical cases to trauma-capable hospitals. Distance is computed using the Haversine formula, and ETA is estimated using realistic urban speed assumptions.

Running the Project
1️⃣ Database Setup (Supabase)

Create a project at https://supabase.com

Open SQL Editor

Run:

database/schema.sql

database/seed.sql

2️⃣ Backend Setup (FastAPI)
cd backend

# Create environment file
cp .env.example .env
# Add your Supabase URL and anon key inside .env

# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn main:app --reload

Backend runs at:

http://localhost:8000

Test endpoint:

curl -X POST http://localhost:8000/recommend \
  -H "Content-Type: application/json" \
  -d '{"severity":"critical","injury_type":"head","location":[13.0586,80.2642],"blood_group":"O+"}'
3️⃣ Frontend Setup (React + Vite)
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev

Frontend runs at:

http://localhost:5173
Integration Into Dispatch Systems

Connect live hospital resource feeds to the PostgreSQL database.

Call the /recommend REST endpoint from existing CAD dashboards.

Embed the frontend PWA in dispatcher terminals or tablets.

Adjust scoring weights in backend logic to align with local policy.