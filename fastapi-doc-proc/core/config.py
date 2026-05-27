import os

class Settings:
    # Variables del archivo .env
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "postgres")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "postgres")
    POSTGRES_HOST: str = os.getenv("POSTGRES_HOST", "compliance_postgres")
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "postgres")
    POSTGRES_PORT: str = os.getenv("POSTGRES_PORT", "5432")

    # URL de conexión a PostgreSQL
    DB_URL: str = f"postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{POSTGRES_HOST}:{POSTGRES_PORT}/{POSTGRES_DB}"

    # Configuración de MinIO (OCI)
    MINIO_HOST: str = os.getenv("MINIO_HOST", "compliance_minio")
    MINIO_ENDPOINT_PORT: str = os.getenv("MINIO_ENDPOINT_PORT", "9000")
    MINIO_ENDPOINT: str = f"{MINIO_HOST}:{MINIO_ENDPOINT_PORT}"
    MINIO_ACCESS_KEY: str = os.getenv("MINIO_ROOT_USER", "minioadmin")
    MINIO_SECRET_KEY: str = os.getenv("MINIO_ROOT_PASSWORD", "minioadmin")
    MINIO_BUCKET: str = os.getenv("MINIO_BUCKET", "documents-bucket")

    # URLs para comunicación interna entre microservicios
    FLASK_SOAP_GATEWAY_HOST: str = os.getenv("FLASK_SOAP_GATEWAY_HOST", "compliance_flask")
    FLASK_SOAP_GATEWAY_PORT: str = os.getenv("FLASK_SOAP_GATEWAY_PORT", "8001")

    EXPRESS_BFF_HOST: str = os.getenv("EXPRESS_BFF_HOST", "compliance_express")
    EXPRESS_BFF_PORT: str = os.getenv("EXPRESS_BFF_PORT", "4000")

    FLASK_GATEWAY_URL: str = f"http://{FLASK_SOAP_GATEWAY_HOST}:{FLASK_SOAP_GATEWAY_PORT}/api/v1/compliance/check"
    BFF_WEBHOOK_URL: str = f"http://{EXPRESS_BFF_HOST}:{EXPRESS_BFF_PORT}/api/v1/webhooks/processing-complete"

settings = Settings()