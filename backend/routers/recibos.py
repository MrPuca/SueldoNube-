import json
import uuid
import httpx
from fastapi import APIRouter, File, UploadFile, HTTPException, Header, Depends
from fastapi.responses import JSONResponse
from config import SUPABASE_URL, get_supabase_headers
from schemas import ReciboExtracted, ReciboCreate
from services.pdf import extract_text_from_pdf, is_scanned_pdf
from services.gemini import extract_recibo_from_text

router = APIRouter()

BUCKET = "recibos-pdf"
MAX_PDF_SIZE = 10 * 1024 * 1024  # 10 MB


async def get_user_from_token(authorization: str = Header(...)) -> str:
    """Extrae y valida el JWT de Supabase Auth."""
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token inválido")
    token = authorization.split(" ")[1]
    
    async with httpx.AsyncClient() as client:
        headers = get_supabase_headers(token)
        resp = await client.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers={**headers, "Authorization": f"Bearer {token}", "apikey": headers["apikey"]},
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Token expirado o inválido")
        return resp.json()["id"]


@router.post("/upload")
async def upload_recibo(
    file: UploadFile = File(...),
    user_id: str = Depends(get_user_from_token),
    authorization: str = Header(...),
):
    """
    Recibe un PDF, extrae datos con Gemini y devuelve JSON para validación.
    El frontend debe confirmar para guardar.
    """
    # Validar tipo de archivo
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=415, detail="Solo se aceptan archivos PDF")

    pdf_bytes = await file.read()

    if len(pdf_bytes) > MAX_PDF_SIZE:
        raise HTTPException(status_code=413, detail="El PDF supera el límite de 10 MB")

    # Extraer texto del PDF
    text = extract_text_from_pdf(pdf_bytes)
    if is_scanned_pdf(text):
        raise HTTPException(
            status_code=415,
            detail="El PDF parece ser una imagen escaneada. Por favor ingresá los datos manualmente.",
        )

    # Llamar a Gemini
    try:
        recibo_data = await extract_recibo_from_text(text)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    return recibo_data


@router.post("/")
async def create_recibo(
    recibo: ReciboExtracted,
    pdf_url: str | None = None,
    user_id: str = Depends(get_user_from_token),
    authorization: str = Header(...),
):
    """Guarda un recibo confirmado en Supabase."""
    token = authorization.split(" ")[1]
    headers = get_supabase_headers(token)

    payload = {
        **recibo.model_dump(mode="json"),
        "user_id": user_id,
        "pdf_url": pdf_url,
    }

    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{SUPABASE_URL}/rest/v1/recibos",
            headers={**headers, "Prefer": "return=representation"},
            json=payload,
        )
        if resp.status_code not in (200, 201):
            raise HTTPException(status_code=500, detail=f"Error guardando en BD: {resp.text}")

    return resp.json()[0]


@router.get("/")
async def list_recibos(
    user_id: str = Depends(get_user_from_token),
    authorization: str = Header(...),
):
    """Lista todos los recibos del usuario autenticado."""
    token = authorization.split(" ")[1]
    headers = get_supabase_headers(token)

    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{SUPABASE_URL}/rest/v1/recibos",
            headers={**headers, "Prefer": "return=representation"},
            params={"order": "fecha_pago.desc"},
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=500, detail="Error obteniendo recibos")

    return resp.json()
