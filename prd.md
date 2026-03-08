
---

### PRD: Gestor Inteligente de Recibos de Sueldo

**1. Resumen del Proyecto**
Aplicación web diseñada para centralizar, almacenar y analizar recibos de sueldo mensuales. El sistema utilizará Inteligencia Artificial para extraer automáticamente los datos financieros del PDF, eliminando la carga manual de datos, y presentará la evolución salarial en un panel interactivo.

**2. Stack Tecnológico Definitivo**

* **Frontend:** Next.js ([https://nextjs.org/](https://nextjs.org/)) - Para la interfaz de usuario y visualización de datos.
* **Backend:** FastAPI con Python ([https://fastapi.tiangolo.com/](https://fastapi.tiangolo.com/)) - Orquestador ligero para procesar el archivo y comunicarse con la IA.
* **Base de Datos y Almacenamiento:** Supabase ([https://supabase.com/](https://supabase.com/)) - PostgreSQL para los datos y Storage (Buckets) para los PDFs físicos.
* **Motor de Extracción (IA):** API de Gemini ([https://aistudio.google.com/](https://aistudio.google.com/)) - Procesamiento del texto bruto del PDF a JSON estructurado.

**3. Flujo Principal del Usuario (Happy Path)**

1. El usuario inicia sesión en la app (Next.js).
2. Arrastra y suelta el recibo de sueldo en formato PDF.
3. El sistema muestra un estado de "Procesando...".
4. El sistema devuelve un formulario pre-completado con los datos extraídos por la IA para que el usuario los valide (Sueldo Neto, Bruto, Fecha, etc.).
5. El usuario confirma y los datos se guardan permanentemente.
6. El panel (Dashboard) se actualiza automáticamente mostrando el nuevo mes en los gráficos de historial.

**4. Modelo de Datos Inicial (Supabase)**

| Columna | Tipo de Dato (PostgreSQL) | Descripción |
| --- | --- | --- |
| `id` | UUID (Primary Key) | Identificador único del registro. |
| `fecha_pago` | DATE | Fecha exacta en la que se realizó el pago. |
| `periodo_mes` | VARCHAR | Mes y año correspondiente al sueldo (ej. "02-2026"). |
| `sueldo_bruto` | NUMERIC(10, 2) | Monto total antes de descuentos. |
| `sueldo_neto` | NUMERIC(10, 2) | Monto final en mano. |
| `retenciones` | NUMERIC(10, 2) | Total de descuentos aplicados. |
| `pdf_url` | TEXT | Enlace al archivo físico guardado en Supabase Storage. |
| `created_at` | TIMESTAMP | Fecha de creación del registro en el sistema. |

---

### Anticipación Estratégica

Para que el proyecto no se estanque en etapas iniciales, debemos definir los límites claros de la versión 1 (MVP):

* **Fuera del alcance del MVP:** Un agente conversacional (chat) complejo. Primero aseguramos la extracción y el guardado. El agente interactivo que responde preguntas sobre el historial se construirá en la fase 2.
* **Seguridad:** Los recibos de sueldo contienen información altamente sensible. Es mandatorio implementar **Row Level Security (RLS)** en Supabase desde el día 1 para asegurar que, aunque la base de datos se expanda, solo tú tengas acceso a tus filas.

### Modelado de Resolución de Problemas (Troubleshooting de la IA)

El punto crítico de falla (Single Point of Failure) es la interacción con la API de Gemini.

* **Problema Potencial 1: Gemini devuelve texto libre en lugar de datos.**
* *Solución Técnica:* Implementar la extracción forzando un formato JSON estricto en el prompt (conocido como *Structured Prompting* o usando la función `response_schema` de la API de Gemini). En el backend (FastAPI), usarás la librería Pydantic para validar que el JSON recibido coincida exactamente con las columnas de tu base de datos antes de intentar el `INSERT`. Si falla, FastAPI rechaza la petición.


* **Problema Potencial 2: El PDF es una imagen escaneada (no texto).**
* *Solución Técnica:* Si tu librería de Python (ej. PyMuPDF) detecta que el PDF no contiene texto seleccionable, el backend debe cancelar la llamada a la IA, devolver un error `415 Unsupported Media Type` al frontend y pedirle al usuario que ingrese los montos manualmente por esta vez.



-