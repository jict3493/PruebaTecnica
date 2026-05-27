from fastapi import FastAPI, Request, Response
import uuid
from datetime import datetime
import re

app = FastAPI()

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/")
async def verify_compliance(request:Request):
    body_bytes = await request.body()
    body_str = body_bytes.decode("utf-8")

    match = re.search(r'<comp:DocumentType>(.*?)</comp:DocumentType>', body_str)

    if not match:
        return generate_soap_fault("Missing or invalid DocumentType")

    doc_type = match.group(1).strip()

    if doc_type == "financial_report" or doc_type == "regulatory_disclosure":
        status = "COMPLIANT"
    elif doc_type == "tax_filing":
        status = "NON_COMPLIANT"
    else:
        return generate_soap_fault("Invalid DocumentType value")

    return generate_response(status)

def generate_response(status):
    xml_response = f"""<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:comp="http://government.example.com/compliance">
   <soapenv:Body>
      <comp:VerifyComplianceResponse>
         <comp:Status>{status}</comp:Status>
         <comp:CheckId>{uuid.uuid4()}</comp:CheckId> # TODO: verify if uuid4 is the best choice
         <comp:Details>Mocked response from legacy system</comp:Details>
         <comp:CheckedAt>{datetime.utcnow().isoformat()}Z</comp:CheckedAt>
      </comp:VerifyComplianceResponse>
   </soapenv:Body>
</soapenv:Envelope>"""
    return Response(content=xml_response, media_type="text/xml")
    
def generate_soap_fault(message):
    fault_xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
   <soapenv:Body>
      <soapenv:Fault>
         <faultcode>soapenv:Client</faultcode>
         <faultstring>SOAP Fault: {message}</faultstring>
      </soapenv:Fault>
   </soapenv:Body>
</soapenv:Envelope>"""
    return Response(content=fault_xml, status_code=500, media_type="text/xml")
    
    
    