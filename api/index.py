import os
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from supabase import create_client

env_path = Path(__file__).resolve().parent.parent / ".env.local"
print("ENV PATH:", env_path)
print("ENV EXISTS:", env_path.exists())
load_dotenv(dotenv_path=env_path)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

print("SUPABASE_URL:", SUPABASE_URL)
print("SUPABASE_KEY FOUND:", bool(SUPABASE_KEY))

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

app = FastAPI(title="DisAssist AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AssistRequest(BaseModel):
    name: str
    email: str
    assist_type: str
    message: Optional[str] = None
    mobility_option: Optional[str] = None
    reminder_title: Optional[str] = None
    reminder_date: Optional[str] = None
    reminder_time: Optional[str] = None

@app.get("/api/health")
def health_check():
    return {"status": "DisAssist AI Python backend is running"}

@app.post("/api/assist")
def create_assist_request(request: AssistRequest):
    try:
        data = {
            "name": request.name,
            "email": request.email,
            "assist_type": request.assist_type,
            "message": request.message,
            "mobility_option": request.mobility_option,
            "reminder_title": request.reminder_title,
            "reminder_date": request.reminder_date if request.reminder_date else None,
            "reminder_time": request.reminder_time if request.reminder_time else None,
            "status": "completed"
        }

        response = supabase.table("assist_requests").insert(data).execute()

        return {
            "success": True,
            "message": "Your action was completed successfully.",
            "record": response.data[0] if response.data else data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/assist")
def get_assist_requests(email: str = ""):
    try:
        query = supabase.table("assist_requests").select("*").order("created_at", desc=True).limit(10)

        if email:
            query = query.eq("email", email)

        response = query.execute()

        return {
            "success": True,
            "records": response.data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))