import os
import logging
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

# ─────────────────────────────
# Base Gemini LLMs
# ─────────────────────────────
_base_gemini_llm = LLM(
    model="gemini/gemini-2.5-flash",
    temperature=0.7,
    api_key=GEMINI_API_KEY
)

_base_gemini_safety_llm = LLM(
    model="gemini/gemini-2.5-flash",
    temperature=0.0,
    api_key=GEMINI_API_KEY
)


# ─────────────────────────────
# SAFE WRAPPER (CRITICAL)
# ─────────────────────────────
class SafeGeminiLLM:
    """
    CrewAI-compatible Gemini wrapper with quota + failure fallback.
    """

    def __init__(self, llm: LLM, fallback_text: str):
        self.llm = llm
        self.fallback_text = fallback_text

    def call(self, *args, **kwargs):
        try:
            response = self.llm.call(*args, **kwargs)

            # Guard against empty / None responses
            if not response:
                raise RuntimeError("Empty response from Gemini")

            return response

        except Exception as e:
            logging.error(f"[Gemini Fallback Triggered] {e}")

            # 🚨 SAFE FALLBACK RESPONSE
            return self.fallback_text


# ─────────────────────────────
# PUBLIC LLMs USED BY AGENTS
# ─────────────────────────────

gemini_llm = SafeGeminiLLM(
    _base_gemini_llm,
    fallback_text=(
        "I’m here with you. I might be having a temporary technical issue, "
        "but your feelings still matter. If this feels overwhelming, "
        "reaching out to someone you trust or a professional could really help."
    )
)

gemini_safety_llm = SafeGeminiLLM(
    _base_gemini_safety_llm,
    fallback_text=(
        "Your safety matters. If you’re feeling at risk right now, "
        "please consider reaching out to a trusted person or a crisis helpline "
        "for immediate support."
    )
)
