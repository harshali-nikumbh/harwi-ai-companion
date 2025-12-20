from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="HarWi Backend")

# ---------- Request Schema ----------
class ChatRequest(BaseModel):
    message: str

# ---------- Health Check ----------
@app.get("/")
def health():
    return {"status": "HarWi backend running 🚀"}

# ---------- TEMP Agent Placeholders ----------
def emotion_agent(message: str) -> str:
    return "neutral"

def advice_agent(message: str, emotion: str) -> str:
    return "I’m here for you. Tell me more."

# ---------- Main Chat Endpoint ----------
@app.post("/chat")
def chat(req: ChatRequest):
    emotion = emotion_agent(req.message)
    reply = advice_agent(req.message, emotion)

    return {
        "project": "HarWi",
        "emotion": emotion,
        "reply": reply
    }
