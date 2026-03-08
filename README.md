# SueldoNube 💼

Gestor Inteligente de Recibos de Sueldo con IA.

Centraliza, almacena y analiza tus recibos de sueldo mensualmente. La IA (Gemini) extrae los datos del PDF automáticamente.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | Next.js + TypeScript + Tailwind |
| Backend | FastAPI + Python (uv) |
| Base de datos | Supabase (PostgreSQL + Storage) |
| IA | Google Gemini API |

---

## Configuración inicial

### 1. Credenciales necesarias

Antes de arrancar, necesitás completar dos archivos:

**`backend/.env`** — agregar:
- `SUPABASE_SERVICE_KEY`: Ir a [Supabase Dashboard](https://supabase.com/dashboard/project/vrniklxvxwlgnfcwhsbs/settings/api) → API → `service_role` secret key
- `GEMINI_API_KEY`: Obtener en [Google AI Studio](https://aistudio.google.com/)

El frontend ya tiene sus variables pre-configuradas en `frontend/.env.local`.

### 2. Supabase Storage

Crear el bucket para los PDFs:
1. Ir a [Storage](https://supabase.com/dashboard/project/vrniklxvxwlgnfcwhsbs/storage/buckets)
2. Crear bucket llamado `recibos-pdf`
3. Marcar como **Private**

---

## Arrancar en desarrollo

### Backend (FastAPI)

```powershell
cd backend
uv run uvicorn main:app --reload --port 8000
```

API disponible en: http://localhost:8000  
Docs interactivas: http://localhost:8000/docs

### Frontend (Next.js)

```powershell
cd frontend
npm run dev
```

App disponible en: http://localhost:3000

---

## Estructura del proyecto

```
SueldoNube/
├── frontend/                # Next.js App Router
│   └── src/
│       ├── app/
│       │   ├── (protected)/ # Rutas protegidas (dashboard, upload)
│       │   ├── login/
│       │   └── register/
│       ├── components/      # Navbar
│       └── lib/supabase/    # Clientes SSR
├── backend/                 # FastAPI
│   ├── main.py
│   ├── config.py
│   ├── schemas.py           # Modelos Pydantic
│   ├── routers/recibos.py   # Endpoints
│   └── services/
│       ├── pdf.py           # PyMuPDF (extracción de texto)
│       └── gemini.py        # Extracción con IA
└── prd.md
```

---

## Flujo de la app

1. Usuario sube PDF → `POST /recibos/upload`
2. Backend extrae texto (PyMuPDF) → llama a Gemini
3. Frontend muestra formulario pre-completado para validar
4. Usuario confirma → `POST /recibos/` guarda en Supabase
5. Dashboard actualiza automáticamente con el nuevo mes
