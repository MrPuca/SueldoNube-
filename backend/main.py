from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import recibos

app = FastAPI(
    title="SueldoNube API",
    description="Backend para el gestor inteligente de recibos de sueldo",
    version="1.0.0",
)

from config import FRONTEND_URL

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", FRONTEND_URL],
    allow_credentials=True,

    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recibos.router, prefix="/recibos", tags=["Recibos"])


@app.get("/health")
async def health():
    return {"status": "ok", "service": "SueldoNube API"}
