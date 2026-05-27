import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from database.database import Base

class ComplianceCheck(Base):
    __tablename__ = "compliance_checks"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    document_id = Column(UUID(as_uuid=True)) # En un caso real llevaría ForeignKey, pero aquí mantenemos el acoplamiento bajo
    status = Column(String, nullable=False)
    details = Column(String)
    checked_at = Column(DateTime, default=datetime.utcnow)