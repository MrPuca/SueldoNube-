import fitz  # PyMuPDF
import io


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """
    Extrae texto de un PDF en bytes.
    
    Returns:
        str: Texto extraído, vacío si el PDF es una imagen escaneada.
        
    Raises:
        ValueError: Si el archivo no es un PDF válido.
    """
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    except Exception as e:
        raise ValueError(f"Archivo inválido o corrupto: {e}")

    full_text = ""
    for page in doc:
        full_text += page.get_text()

    doc.close()
    return full_text.strip()


def is_scanned_pdf(text: str) -> bool:
    """Determina si el PDF es una imagen escaneada (sin texto seleccionable)."""
    return len(text) < 50  # Menos de 50 chars = casi seguro que es imagen
