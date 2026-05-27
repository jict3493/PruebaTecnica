from pydantic import BaseModel, ConfigDict
import uuid
from datetime import datetime

# Definimos cómo queremos que salga el JSON hacia el frontend/BFF
class DocumentResponse(BaseModel):
    id: int
    filename: str
    document_type: str
    status: str
    user_id: str
    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)