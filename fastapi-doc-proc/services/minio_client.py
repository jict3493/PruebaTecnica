from minio import Minio
from core.config import settings

# Instancia global del cliente
minio_client = Minio(
    settings.MINIO_ENDPOINT,
    access_key=settings.MINIO_ACCESS_KEY,
    secret_key=settings.MINIO_SECRET_KEY,
    secure=False
)

def init_bucket():
    if not minio_client.bucket_exists(settings.MINIO_BUCKET):
        minio_client.make_bucket(settings.MINIO_BUCKET)

def upload_file(object_name: str, file_data, content_type: str):
    """
    Sube un archivo al bucket. Si se migra a OCI nativo, 
    solo hay que modificar el contenido de esta función.
    """
    minio_client.put_object(
        bucket_name=settings.MINIO_BUCKET,
        object_name=object_name,
        data=file_data,
        length=-1,
        part_size=10*1024*1024,
        content_type=content_type
    )