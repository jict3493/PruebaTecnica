import os

class Settings:
    POSTGRES_USER = os.getenv("POSTGRES_USER", "compliance_user")
    POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD", "compliance_password")
    POSTGRES_HOST = os.getenv("POSTGRES_HOST", "compliance_postgres")
    POSTGRES_PORT = os.getenv("POSTGRES_PORT", "5432")
    POSTGRES_DB = os.getenv("POSTGRES_DB", "compliance_db")

    DB_URL = f"postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{POSTGRES_HOST}:{POSTGRES_PORT}/{POSTGRES_DB}"
    
    # URL interna de la red de Docker apuntando al Mock SOAP
    MOCK_SOAP_HOST = os.getenv("MOCK_SOAP_HOST", "")
    MOCK_SOAP_PORT = os.getenv("MOCK_SOAP_PORT", "")
    MOCK_SOAP_URL = f"http://{MOCK_SOAP_HOST}:{MOCK_SOAP_PORT}/"

settings = Settings()