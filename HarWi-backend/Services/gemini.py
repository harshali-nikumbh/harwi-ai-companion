import os
from dotenv import load_dotenv
from crewai import LLM

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY missing")

# ✅ RAW LLM (FOR AGENTS)
gemini_llm = LLM(
    model="gemini/gemini-2.5-flash",
    temperature=0.7,
    api_key=GEMINI_API_KEY
)

# ✅ RAW SAFETY LLM
gemini_safety_llm = LLM(
    model="gemini/gemini-2.5-flash",
    temperature=0.0,
    api_key=GEMINI_API_KEY
)

