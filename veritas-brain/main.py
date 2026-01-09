import os
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from pydantic import BaseModel
from openai import AzureOpenAI
import requests
import uuid

app = FastAPI()

# Configuration
OPENAI_KEY = os.getenv(
    "AZURE_OPENAI_KEY")
OPENAI_ENDPOINT = os.getenv(
    "AZURE_OPENAI_ENDPOINT")
TRANSLATOR_KEY = os.getenv(
    "AZURE_TRANSLATOR_KEY")
TRANSLATOR_REGION = "eastus2"
TRANSLATOR_ENDPOINT = os.getenv(
    "AZURE_TRANSLATOR_ENDPOINT")

DEPLOYMENT_NAME = "gpt-4o-mini"

client = AzureOpenAI(
    api_key=OPENAI_KEY,
    api_version="2023-05-15",
    azure_endpoint=OPENAI_ENDPOINT
)


class DiagnosisResponse(BaseModel):
    diagnosis: str
    confidence: float
    skeptic_rebuttal: str
    final_verdict: str


class ChatRequest(BaseModel):
    message: str
    context: str = "No patient context available."  # <--- NEW FIELD


@app.post("/chat")
async def chat_general(request: ChatRequest):
    # We inject the medical findings into the System Prompt
    system_prompt = f"""
    You are Veritas Copilot, an AI assistant for a doctor.
    
    CURRENT PATIENT CONTEXT:
    {request.context}
    
    RULES:
    1. Answer the doctor's questions based specifically on the context above.
    2. Be concise and professional.
    3. If the context mentions "Skeptic Rebuttal," help the doctor weigh the risks.
    """

    try:
        response = client.chat.completions.create(
            model=DEPLOYMENT_NAME,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": request.message}
            ]
        )
        return {"reply": response.choices[0].message.content}
    except Exception as e:
        return {"reply": "I'm having trouble accessing the patient context right now."}


@app.get("/")
def health_check():
    return {"status": "Brain is active"}


@app.post("/analyze-scan", response_model=DiagnosisResponse)
async def analyze_scan(
    file: UploadFile = File(...),
    age: str = Form(default="Unknown"),
    symptoms: str = Form(default="None")
):
    # 1. AGENT A (Vision Model) - Still simulates a positive result for the demo
    ai_diagnosis = "Early Stage Alzheimer's"
    confidence_score = 0.89

    # 2. AGENT B (The Skeptic) - UPDATED PROMPT
    # We force the AI to compare the Diagnosis vs. The Patient's Context
    skeptic_prompt = f"""
    CONTEXT:
    - Predicted Diagnosis: {ai_diagnosis} (Confidence: {confidence_score})
    - Patient Age: {age}
    - Symptoms: {symptoms}
    
    TASK:
    You are a rigorous medical auditor. Your job is to try to disprove the predicted diagnosis. 
    1. FIRST, check if the diagnosis makes sense for the patient's age. (e.g., Alzheimer's in a 25-year-old is statistically impossible).
    2. If the age/symptoms don't match, reject the diagnosis completely.
    3. If they do match, suggest mimics like 'Normal Pressure Hydrocephalus'.
    4. Keep it under 3 sentences. Don't reject a proposal, just say that it is highly unlikely
    """

    skeptic_response = client.chat.completions.create(
        model=DEPLOYMENT_NAME,
        messages=[
            {"role": "system", "content": "You are a critical medical auditor."},
            {"role": "user", "content": skeptic_prompt}
        ]
    )
    rebuttal = skeptic_response.choices[0].message.content

    # 3. AGENT C (The Verdict)
    verdict_prompt = f"""
    Agent A (Vision AI) says: {ai_diagnosis} (89% Confidence).
    Agent B (Auditor) argues: {rebuttal}.
    
    Patient Context: Age {age}, Symptoms {symptoms}.
    
    TASK:
    You are the Chief Medical Officer.
    1. Weigh the evidence. Is Agent A hallucinating? Is Agent B being too cautious?
    2. Provide a FINAL, binding recommendation for the doctor.
    3. Be decisive. (Max 2 sentences).
    """

    verdict_response = client.chat.completions.create(
        model=DEPLOYMENT_NAME,
        messages=[
            # <--- New Persona
            {"role": "system", "content": "You are a wise, decisive Chief Medical Officer."},
            {"role": "user", "content": verdict_prompt}
        ]
    )
    final_verdict = verdict_response.choices[0].message.content

    return {
        "diagnosis": ai_diagnosis,
        "confidence": confidence_score,
        "skeptic_rebuttal": rebuttal,
        "final_verdict": final_verdict,
    }


class TranslationRequest(BaseModel):
    text: str
    target_language: str  # e.g., 'es' for Spanish, 'hi' for Hindi


@app.post("/translate")
async def translate_text(request: TranslationRequest):
    path = '/translate'
    constructed_url = TRANSLATOR_ENDPOINT + path

    params = {
        'api-version': '3.0',
        'from': 'en',
        'to': [request.target_language]
    }

    headers = {
        'Ocp-Apim-Subscription-Key': TRANSLATOR_KEY,
        # IMPORTANT: If your resource is Global, use 'global'.
        # If it's East US, use 'eastus'. Check Azure Portal!
        'Ocp-Apim-Subscription-Region': TRANSLATOR_REGION,
        'Content-type': 'application/json',
        'X-ClientTraceId': str(uuid.uuid4())
    }

    body = [{'text': request.text}]

    try:
        response = requests.post(
            constructed_url, params=params, headers=headers, json=body)
        response_json = response.json()

        # --- NEW ERROR HANDLING ---
        # If Azure returns an error, it sends a dictionary with an 'error' key
        if isinstance(response_json, dict) and 'error' in response_json:
            error_msg = response_json['error'].get(
                'message', 'Unknown Azure Error')
            return {"translated_text": f"Azure Error: {error_msg}"}

        # Standard success path
        translated_text = response_json[0]['translations'][0]['text']
        return {"translated_text": translated_text}

    except Exception as e:
        # Print the full error to the terminal so you can see it
        print(f"Translation Exception: {str(e)}")
        return {"translated_text": "Backend Error: Check Terminal logs"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
