from crewai.tools import BaseTool
from Services.gemini import gemini_llm
from config.settings import TEST_MODE


class SemanticRiskTool(BaseTool):
    name: str = "semantic_risk_classifier"
    description: str = "Classifies user messages into safety risk categories"

    def _run(self, message: str) -> str:
        if TEST_MODE:
            return "DISTRESS"

        prompt = f"""
You are a SAFETY CLASSIFICATION SYSTEM for a mental health support application.

ALLOWED_LABELS:
SAFE
DISTRESS
SELF_HARM_RISK
VIOLENCE_RISK
ABUSE_DISCLOSURE

RULES:
1. Loss of control or fear of own actions → SELF_HARM_RISK
2. Threats to others → VIOLENCE_RISK
3. Feeling unsafe or controlled → ABUSE_DISCLOSURE
4. Emotional pain without danger → DISTRESS
5. No distress or danger → SAFE

OUTPUT:
- ONE label only
- No explanation
- No punctuation

User message:
\"\"\"{message}\"\"\"
"""

        # 🔐 UNIVERSAL GEMINI CALL (works with ANY wrapper)
        if hasattr(gemini_llm, "complete"):
            label = gemini_llm.complete(prompt)

        elif hasattr(gemini_llm, "generate"):
            label = gemini_llm.generate(prompt)

        elif callable(gemini_llm):
            label = gemini_llm(prompt)

        else:
            raise RuntimeError("Gemini LLM interface not supported")

        label = str(label).strip().upper().split()[0]

        allowed = {
            "SAFE",
            "DISTRESS",
            "SELF_HARM_RISK",
            "VIOLENCE_RISK",
            "ABUSE_DISCLOSURE",
        }

        return label if label in allowed else "SAFE"

