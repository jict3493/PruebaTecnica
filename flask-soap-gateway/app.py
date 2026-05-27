import uuid
from flask import Flask, request, jsonify
from database.database import SessionLocal, Base, engine
from database.models import ComplianceCheck
from services.soap_client import call_government_soap

# Aseguramos que la tabla exista
Base.metadata.create_all(bind=engine)

app = Flask(__name__)

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "service": "flask-soap-gateway"})

@app.route('/api/v1/compliance/check', methods=['POST'])
def check_compliance():
    data = request.get_json()
    
    if not data or 'document_id' not in data or 'document_type' not in data:
        return jsonify({"error": "Missing document_id or document_type"}), 400
        
    document_id = data['document_id']
    document_type = data['document_type']
    
    # 1. Llamar al servicio legacy
    soap_result = call_government_soap(document_id, document_type)
    
    # 2. Guardar en PostgreSQL
    db = SessionLocal()
    try:
        check_record = ComplianceCheck(
            document_id=uuid.UUID(document_id),
            status=soap_result["status"],
            details=soap_result["details"]
        )
        db.add(check_record)
        db.commit()
        db.refresh(check_record)
        
        # Convertimos a JSON plano para la respuesta
        response_data = {
            "check_id": str(check_record.id),
            "document_id": str(check_record.document_id),
            "status": check_record.status,
            "details": check_record.details,
            "checked_at": check_record.checked_at.isoformat()
        }
        return jsonify(response_data), 200
        
    except Exception as e:
        db.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()

@app.route('/api/v1/compliance/status/<document_id>', methods=['GET'])
def get_compliance_status(document_id):
    db = SessionLocal()
    try:
        # Obtenemos el check más reciente para este documento
        check = db.query(ComplianceCheck).filter(
            ComplianceCheck.document_id == uuid.UUID(document_id)
        ).order_by(ComplianceCheck.checked_at.desc()).first()
        
        if not check:
            return jsonify({"error": "Compliance check not found"}), 404
            
        return jsonify({
            "check_id": str(check.id),
            "status": check.status,
            "details": check.details,
            "checked_at": check.checked_at.isoformat()
        }), 200
    finally:
        db.close()