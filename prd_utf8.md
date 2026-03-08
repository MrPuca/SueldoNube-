
---

### PRD: Gestor Inteligente de Recibos de Sueldo

**1. Resumen del Proyecto**
AplicaciÃ³n web diseÃ±ada para centralizar, almacenar y analizar recibos de sueldo mensuales. El sistema utilizarÃ¡ Inteligencia Artificial para extraer automÃ¡ticamente los datos financieros del PDF, eliminando la carga manual de datos, y presentarÃ¡ la evoluciÃ³n salarial en un panel interactivo.

**2. Stack TecnolÃ³gico Definitivo**

* **Frontend:** Next.js ([https://nextjs.org/](https://nextjs.org/)) - Para la interfaz de usuario y visualizaciÃ³n de datos.
* **Backend:** FastAPI con Python ([https://fastapi.tiangolo.com/](https://fastapi.tiangolo.com/)) - Orquestador ligero para procesar el archivo y comunicarse con la IA.
* **Base de Datos y Almacenamiento:** Supabase ([https://supabase.com/](https://supabase.com/)) - PostgreSQL para los datos y Storage (Buckets) para los PDFs fÃ­sicos.
* **Motor de ExtracciÃ³n (IA):** API de Gemini ([https://aistudio.google.com/](https://aistudio.google.com/)) - Procesamiento del texto bruto del PDF a JSON estructurado.

**3. Flujo Principal del Usuario (Happy Path)**

1. El usuario inicia sesiÃ³n en la app (Next.js).
2. Arrastra y suelta el recibo de sueldo en formato PDF.
3. El sistema muestra un estado de "Procesando...".
4. El sistema devuelve un formulario pre-completado con los datos extraÃ­dos por la IA para que el usuario los valide (Sueldo Neto, Bruto, Fecha, etc.).
5. El usuario confirma y los datos se guardan permanentemente.
6. El panel (Dashboard) se actualiza automÃ¡ticamente mostrando el nuevo mes en los grÃ¡ficos de historial.

**4. Modelo de Datos Inicial (Supabase)**

| Columna | Tipo de Dato (PostgreSQL) | DescripciÃ³n |
| --- | --- | --- |
| `id` | UUID (Primary Key) | Identificador Ãºnico del registro. |
| `fecha_pago` | DATE | Fecha exacta en la que se realizÃ³ el pago. |
| `periodo_mes` | VARCHAR | Mes y aÃ±o correspondiente al sueldo (ej. "02-2026"). |
| `sueldo_bruto` | NUMERIC(10, 2) | Monto total antes de descuentos. |
| `sueldo_neto` | NUMERIC(10, 2) | Monto final en mano. |
| `retenciones` | NUMERIC(10, 2) | Total de descuentos aplicados. |
| `pdf_url` | TEXT | Enlace al archivo fÃ­sico guardado en Supabase Storage. |
| `created_at` | TIMESTAMP | Fecha de creaciÃ³n del registro en el sistema. |

---

### AnticipaciÃ³n EstratÃ©gica

Para que el proyecto no se estanque en etapas iniciales, debemos definir los lÃ­mites claros de la versiÃ³n 1 (MVP):

* **Fuera del alcance del MVP:** Un agente conversacional (chat) complejo. Primero aseguramos la extracciÃ³n y el guardado. El agente interactivo que responde preguntas sobre el historial se construirÃ¡ en la fase 2.
* **Seguridad:** Los recibos de sueldo contienen informaciÃ³n altamente sensible. Es mandatorio implementar **Row Level Security (RLS)** en Supabase desde el dÃ­a 1 para asegurar que, aunque la base de datos se expanda, solo tÃº tengas acceso a tus filas.

### Modelado de ResoluciÃ³n de Problemas (Troubleshooting de la IA)

El punto crÃ­tico de falla (Single Point of Failure) es la interacciÃ³n con la API de Gemini.

* **Problema Potencial 1: Gemini devuelve texto libre en lugar de datos.**
* *SoluciÃ³n TÃ©cnica:* Implementar la extracciÃ³n forzando un formato JSON estricto en el prompt (conocido como *Structured Prompting* o usando la funciÃ³n `response_schema` de la API de Gemini). En el backend (FastAPI), usarÃ¡s la librerÃ­a Pydantic para validar que el JSON recibido coincida exactamente con las columnas de tu base de datos antes de intentar el `INSERT`. Si falla, FastAPI rechaza la peticiÃ³n.


* **Problema Potencial 2: El PDF es una imagen escaneada (no texto).**
* *SoluciÃ³n TÃ©cnica:* Si tu librerÃ­a de Python (ej. PyMuPDF) detecta que el PDF no contiene texto seleccionable, el backend debe cancelar la llamada a la IA, devolver un error `415 Unsupported Media Type` al frontend y pedirle al usuario que ingrese los montos manualmente por esta vez.



-