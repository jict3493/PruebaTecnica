import requests
import xml.etree.ElementTree as ET
from core.config import settings

def call_government_soap(document_id: str, document_type: str) -> dict:
    # 1. Armamos el Request estricto
    payload = f"""<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:comp="http://government.example.com/compliance">
   <soapenv:Body>
      <comp:VerifyComplianceRequest>
         <comp:DocumentId>{document_id}</comp:DocumentId>
         <comp:DocumentType>{document_type}</comp:DocumentType>
      </comp:VerifyComplianceRequest>
   </soapenv:Body>
</soapenv:Envelope>"""

    headers = {'Content-Type': 'text/xml; charset=utf-8'}
    
    try:
        # 2. Disparamos la petición
        response = requests.post(settings.MOCK_SOAP_URL, data=payload, headers=headers)
        
        # 3. Parseamos la respuesta (Incluso si es un 500 SOAP Fault)
        root = ET.fromstring(response.text)
        
        # Definimos los namespaces para que ElementTree pueda buscar
        namespaces = {
            'soapenv': 'http://schemas.xmlsoap.org/soap/envelope/',
            'comp': 'http://government.example.com/compliance'
        }
        
        # Buscamos si hay un Fault (Error)
        fault = root.find('.//soapenv:Fault', namespaces)
        if fault is not None:
            faultstring = fault.find('faultstring').text
            return {"status": "ERROR", "details": faultstring}
            
        # Si fue exitoso, extraemos los datos
        status = root.find('.//comp:Status', namespaces).text
        details = root.find('.//comp:Details', namespaces).text
        
        return {"status": status, "details": details}
        
    except Exception as e:
        return {"status": "ERROR", "details": f"Connection failed: {str(e)}"}