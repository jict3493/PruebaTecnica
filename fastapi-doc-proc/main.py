from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.database import engine, Base, SessionLocal
from database.models import User, Document, ComplianceCheck
from routers import documents
from services.minio_client import init_bucket

# Crear tablas si no existen (idealmente con Alembic, pero esto sirve para la prueba)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Plataforma Compliance - Doc Proc API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:4000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    # Aseguramos que el bucket de OCI/MinIO esté listo al arrancar
    init_bucket()
    
    db = SessionLocal()
    try:
        user = db.query(User).first()
        if not user:
            test_user = User(email="prueba@test.com")
            db.add(test_user)
            db.commit()
            db.refresh(test_user)
            print(f"\n{'='*60}")
            print(f"✅ USUARIO DE PRUEBA CREADO EXITOSAMENTE")
            print(f"👉 Usa este user_id para tus pruebas: {test_user.id}")
            print(f"{'='*60}\n")
    finally:
        db.close()

# Registramos los endpoints
app.include_router(documents.router)

# Healthcheck base
@app.get("/health")
def health_check():
    return {"status": "ok", "service": "fastapi-doc-proc"}