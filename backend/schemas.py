from pydantic import BaseModel, field_validator
from datetime import date
from typing import Optional
import re


class ReciboExtracted(BaseModel):
    """Modelo de datos extraídos por Gemini del PDF."""
    fecha_pago: date
    periodo_mes: str          # "02-2026"
    empresa: Optional[str] = None
    sueldo_bruto: float
    sueldo_neto: float
    retenciones: Optional[float] = None
    conceptos_json: Optional[dict] = None

    @field_validator("periodo_mes")
    @classmethod
    def validate_periodo(cls, v: str) -> str:
        if not re.match(r"^\d{2}-\d{4}$", v):
            raise ValueError("periodo_mes debe tener formato MM-YYYY, ej: '02-2026'")
        return v

    @field_validator("sueldo_bruto", "sueldo_neto")
    @classmethod
    def validate_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Los montos deben ser positivos")
        return v


class ReciboCreate(ReciboExtracted):
    """Schema para crear un recibo en la base de datos (agrega user_id)."""
    user_id: str
    pdf_url: Optional[str] = None


class ReciboResponse(ReciboCreate):
    """Schema de respuesta incluyendo campos generados por la BD."""
    id: str
    created_at: str
