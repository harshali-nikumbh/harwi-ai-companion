from fastapi import FastAPI
from pydantic import BaseModel

from orchestrator.orchestrator import HarWiOrchestrator

# -------------------------------------------------
# App initialization
# -------------------------------------------------
app = FastAPI(title="HarWi Backend")

# -------------------------------------------------
# SINGLE orchestrator instance (IMPORTANT)
# -------------------------------------------------
orchestrator = HarWiOrchestrator()

# -------------------------------------------------
# Request schema
# -------------------------------------------------
class ChatRequest(BaseModel):
    user_id: str
    message: str

# -------------------------------------------------
# Chat API (HTTP)
# -------------------------------------------------
@app.post("/chat")
def chat(request: ChatRequest):
    """
    HTTP chat endpoint (safe for frontend, Postman, Swagger)
    """
    response = orchestrator.handle_message(
        user_message=request.message,
        user_id=request.user_id
    )
    return response

# -------------------------------------------------
# Health check
# -------------------------------------------------
@app.get("/health")
def health_check():
    return {"status": "healthy"}

