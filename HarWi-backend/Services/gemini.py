import os
from dotenv import load_dotenv
from crewai import LLM

# Load environment variables
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY not found. "
        "Add it to your .env file and restart the terminal."
    )

# ✅ CORRECT MODEL NAME FOR CREWAI
gemini_llm = LLM(
    model="gemini/gemini-2.5-flash",
    temperature=0.7,
    api_key=GEMINI_API_KEY
)

gemini_safety_llm = LLM(
    model="gemini/gemini-2.5-flash",
    temperature=0.0,
    api_key=GEMINI_API_KEY
)
