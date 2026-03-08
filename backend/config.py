import os
import httpx
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")


def get_supabase_headers(user_jwt: str | None = None) -> dict:
    """Headers para llamar a Supabase REST API."""
    headers = {
        "apikey": SUPABASE_SERVICE_KEY,
        "Content-Type": "application/json",
    }
    if user_jwt:
        headers["Authorization"] = f"Bearer {user_jwt}"
    else:
        headers["Authorization"] = f"Bearer {SUPABASE_SERVICE_KEY}"
    return headers


def get_supabase_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(base_url=SUPABASE_URL, timeout=30.0)
