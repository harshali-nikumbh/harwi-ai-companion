from fastapi import APIRouter
from pydantic import BaseModel
from orchestrator.orchestrator import HarWiOrchestrator

router = APIRouter()
orch = HarWiOrchestrator()

class ChatRequest(BaseModel):
    message: str
    user_id: str | None = None

@router.post("/chat")
def chat(req: ChatRequest):
    return orch.handle_message(
        user_message=req.message,
        user_id=req.user_id
    )
