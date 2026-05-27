# Plataforma de Compliance Regulatorio - Arquitectura de Microservicios

Plataforma de grado empresarial diseñada para la validación, almacenamiento y auditoría de documentos regulatorios. El sistema utiliza una arquitectura distribuida basada en el patrón **BFF (Backend for Frontend)** y **Persistencia Políglota**, garantizando alta disponibilidad, trazabilidad estricta y segregación de responsabilidades.



---

## Arquitectura del Sistema

El ecosistema está compuesto por contenedores Docker orquestados, divididos en capas funcionales independientes:

### 1. Capa de Presentación (Frontend)
* **Tecnología:** React (Vite) + TypeScript.
* **Puerto:** `3000`
* **Responsabilidad:** Interfaz de usuario reactiva. Implementa un Dashboard de métricas globales y una vista de detalle en bloques semánticos (Metadata + Diagnóstico + Logs).
* **Detalles Clave:** * Implementa un área de *Drag & Drop* nativa y segura.
    * Paginación del lado del servidor (Server-Side Pagination) para optimizar el renderizado de históricos largos.
    * Conexión persistente vía WebSockets para reaccionar a cambios de estado en tiempo real sin *polling*.

### 2. Capa de Orquestación (Express BFF / API Gateway)
* **Tecnología:** Node.js + Express + TypeScript + Socket.io.
* **Puerto:** `4000`
* **Responsabilidad:** Actúa como único punto de entrada para el cliente, aislando la complejidad de la red interna.
* **Detalles Clave:**
    * **Agregación Concurrente:** Utiliza `Promise.all` para unificar respuestas de FastAPI, Flask y MongoDB en un solo payload estructurado.
    * **Streaming Proxy:** Canaliza flujos binarios (`octet-stream`) desde MinIO hacia el cliente mediante `.pipe()`, permitiendo descargas seguras sin exponer las credenciales del Object Storage ni saturar la memoria RAM del servidor de Node.
    * **Auditoría Automática:** Middleware no bloqueante que intercepta el tráfico y registra accesos de forma asíncrona en la base de datos NoSQL.

### 3. Capa Transaccional Core (FastAPI)
* **Tecnología:** Python + FastAPI + SQLAlchemy + Pydantic.
* **Puerto:** `8000`
* **Responsabilidad:** Fuente de la verdad para entidades relacionales y gestión del almacenamiento físico.
* **Detalles Clave:**
    * Validación estricta de esquemas.
    * Integración nativa con el SDK de MinIO.
    * Endpoint de *Bootstrap* dinámico que expone un usuario semilla para facilitar pruebas *frictionless* en el frontend.

### 4. Capa de Reglas de Negocio (Flask Engine)
* **Tecnología:** Python + Flask.
* **Puerto:** `8001`
* **Responsabilidad:** Motor asíncrono para la evaluación profunda de las reglas de compliance sobre los documentos enviados.

### 5. Capa de Persistencia (Políglota)
* **PostgreSQL:** Almacena la metadata relacional (Usuarios, Documentos, Estados). Garantiza la integridad referencial y las transacciones ACID.
* **MongoDB:** Colecciones `audit_logs` y `processing_events`. Optimizado para alta velocidad de escritura (Append-Only) y almacenamiento de logs no estructurados.
* **MinIO (Object Storage):** Alojamiento físico de los archivos subidos, compatible con la API de Amazon S3, listo para migración a servicios en la nube como OCI Object Storage.

---

## Decisiones Críticas de Diseño

1.  **Desacoplamiento de UI y Datos:** El BFF entrega objetos semánticos puros (`metadata`, `compliance`, `events`). El Frontend tiene la responsabilidad exclusiva de mapearlos a componentes visuales.
2.  **Programación Defensiva (Frontend):** Implementación exhaustiva de *Optional Chaining* (`?.`) y *Fallbacks* (`|| []`) para evitar *crashes* en el navegador ante payloads malformados o servicios degradados.

---

## Despliegue y Ejecución

El entorno está completamente dockerizado. Para levantar el stack completo desde cero y en frío:

```bash
docker compose up -d --build
```