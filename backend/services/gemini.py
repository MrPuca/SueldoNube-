import json
import os
import google.generativeai as genai
from config import GEMINI_API_KEY
from schemas import ReciboExtracted

genai.configure(api_key=GEMINI_API_KEY)

EXTRACTION_PROMPT = """
Eres un extractor experto de datos de recibos de sueldo argentinos.
Analiza el siguiente texto extraído de un PDF de recibo de sueldo.

Extrae ÚNICAMENTE los siguientes campos y devuelve un JSON válido sin texto adicional:
- fecha_pago: fecha de pago en formato YYYY-MM-DD
- periodo_mes: mes y año en formato MM-YYYY (ej: "02-2026")
- empresa: nombre del empleador (si se puede identificar, sino null)
- sueldo_bruto: monto total antes de descuentos (número decimal)
- sueldo_neto: monto final en mano (número decimal)
- retenciones: total de descuentos (número decimal, puede ser null)
- conceptos_json: objeto con los conceptos detallados del recibo (claves en snake_case, valores numéricos)

Si no puedes identificar un campo con certeza, usa null.
Devuelve SOLO el JSON, sin backticks ni explicaciones.

TEXTO DEL RECIBO:
{text}
"""

RESPONSE_SCHEMA = {
    "type": "object",
    "properties": {
        "fecha_pago": {"type": "string"},
        "periodo_mes": {"type": "string"},
        "empresa": {"type": "string", "nullable": True},
        "sueldo_bruto": {"type": "number"},
        "sueldo_neto": {"type": "number"},
        "retenciones": {"type": "number", "nullable": True},
        "conceptos_json": {"type": "object", "nullable": True},
    },
    "required": ["fecha_pago", "periodo_mes", "sueldo_bruto", "sueldo_neto"],
}


async def extract_recibo_from_text(pdf_text: str) -> ReciboExtracted:
    """
    Envía el texto del PDF a Gemini y devuelve los datos validados.
    
    Raises:
        ValueError: Si Gemini no devuelve un JSON válido o falla la validación Pydantic.
    """
    model = genai.GenerativeModel(
        "gemini-2.5-flash",
        generation_config=genai.GenerationConfig(
            response_mime_type="application/json",
        ),
    )

    prompt = EXTRACTION_PROMPT.format(text=pdf_text[:8000])  # Limitar tokens

    try:
        response = model.generate_content(prompt)
        raw_json = response.text
        data = json.loads(raw_json)
    except json.JSONDecodeError as e:
        raise ValueError(f"Gemini no devolvió JSON válido: {e}")
    except Exception as e:
        raise ValueError(f"Error al llamar a Gemini: {e}")

    # Validación estricta con Pydantic
    try:
        recibo = ReciboExtracted(**data)
    except Exception as e:
        raise ValueError(f"Los datos de Gemini no pasan la validación: {e}")

    return recibo
