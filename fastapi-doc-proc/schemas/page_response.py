from typing import List, Any
from pydantic import BaseModel

# Creamos el esquema que define la nueva estructura de la respuesta
class DocumentPageResponse(BaseModel):
    total: int
    items: List[Any]