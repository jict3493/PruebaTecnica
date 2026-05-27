from schemas.page_response import DocumentPageResponse
import uuid
import httpx
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from database.database import get_db, SessionLocal
from database.models import Document, User
from schemas.document import DocumentResponse
from services import minio_client
from core.config import settings

# Prefix para no repetir la ruta en cada endpoint
router = APIRouter(prefix="/api/v1/documents", tags=["Documents"])

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    document_type: str = Form(...),
    user_id: str = Form(...),
    db: Session = Depends(get_db)
):
    try:
        user_uuid = uuid.UUID(user_id)
        object_name = f"{user_uuid}/{uuid.uuid4()}_{file.filename}"
        
        # Delegamos la subida al servicio
        minio_client.upload_file(object_name, file.file, file.content_type)
        
        new_doc = Document(
            user_id=user_uuid,
            filename=file.filename,
            document_type=document_type,
            minio_object_name=object_name
        )
        db.add(new_doc)
        db.commit()
        db.refresh(new_doc)
        
        return {"message": "Document uploaded successfully", "document_id": str(new_doc.id)}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("")
def list_documents(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    total_records = db.query(Document).count()

    if limit == 0:
        items = db.query(Document).order_by(Document.uploaded_at.desc()).all()
    else:
        items = db.query(Document).order_by(Document.uploaded_at.desc()).offset(skip).limit(limit).all()

    if limit > 0:
        return {"total": total_records, "items": items, "page": skip // limit + 1, "limit": limit, "totalPages": total_records // limit + 1}
    else:
        return {"items": items}

@router.get("/test-user")
def get_bootstrap_test_user(db: Session = Depends(get_db)):
    user = db.query(User).first()
    return  {"user_id": str(user.id)}

@router.get("/{id}")
def get_document(id: str, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

@router.post("/{id}/process")
async def process_document(id: str, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    # 1. Verificamos que el documento exista
    doc = db.query(Document).filter(Document.id == id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    if doc.status != "PENDING":
        return {"message": f"Document is already {doc.status}", "document_id": id}

    # 2. Marcamos como procesando y guardamos
    doc.status = "PROCESSING"
    db.commit()

    # 3. Encolamos la tarea pesada
    background_tasks.add_task(process_document_task, str(doc.id), doc.document_type)

    # 4. Respondemos inmediatamente al usuario
    return {
        "message": "Processing triggered successfully", 
        "document_id": id, 
        "status": "PROCESSING"
    }

async def process_document_task(document_id: str, document_type: str):
    """
    Tarea en segundo plano:
    1. Llama al Flask SOAP Gateway
    2. Actualiza el estado en PostgreSQL
    3. Dispara el Webhook hacia el BFF en Node.js
    """
    async with httpx.AsyncClient() as client:
        # 1. Llamar a Flask
        try:
            flask_resp = await client.post(
                settings.FLASK_GATEWAY_URL,
                json={"document_id": document_id, "document_type": document_type},
                timeout=10.0
            )
            flask_resp.raise_for_status()
            result = flask_resp.json()
            new_status = "COMPLETED" if result.get("status") in ["COMPLIANT", "NON_COMPLIANT"] else "FAILED"
        except Exception as e:
            result = {"error": str(e)}
            new_status = "FAILED"

    # 2. Actualizar estado en PostgreSQL (abrimos una sesión nueva para el background thread)
    db = SessionLocal()
    try:
        doc = db.query(Document).filter(Document.id == uuid.UUID(document_id)).first()
        if doc:
            doc.status = new_status
            db.commit()
    finally:
        db.close()

    # 3. Disparar webhook al BFF (Node.js) - Aunque aún no exista, dejamos la lógica lista
    async with httpx.AsyncClient() as client:
        try:
            await client.post(
                settings.BFF_WEBHOOK_URL,
                json={
                    "document_id": document_id, 
                    "status": new_status, 
                    "compliance_result": result
                },
                timeout=5.0
            )
        except httpx.RequestError:
            # Es normal que falle ahora mismo porque no hemos levantado Node.js
            pass