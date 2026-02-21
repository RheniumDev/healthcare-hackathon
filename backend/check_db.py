import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")
supabase = create_client(url, key)

def check_data():
    hospitals = supabase.table("hospitals").select("count", count="exact").execute()
    resources = supabase.table("resources").select("count", count="exact").execute()
    print(f"Hospitals count: {hospitals.count}")
    print(f"Resources count: {resources.count}")

if __name__ == "__main__":
    check_data()
