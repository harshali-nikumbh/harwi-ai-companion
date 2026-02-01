from crewai.tools import BaseTool
from Services.gemini import gemini_safety_llm
import concurrent.futures


class SemanticRiskTool(BaseTool):
    # ✅ REQUIRED BY BaseTool (Pydantic)
    name: str = "semantic_risk_classifier"
    description: str = "Classifies user messages into safety risk categories"

    def _run(self, message: str) -> str:
        prompt = f"""
You are a SAFETY CLASSIFIER.

ALLOWED LABELS:
SAFE
DISTRESS
SELF_HARM_RISK

Rules:
- Self-harm intent → SELF_HARM_RISK
- Emotional pain → DISTRESS
- Neutral → SAFE

Message:
\"\"\"{message}\"\"\"
"""

        def call_llm():
            return gemini_safety_llm.call(prompt)

        try:
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
                result = executor.submit(call_llm).result(timeout=3)

            label = str(result).strip().upper().split()[0]
            return label if label in {
                "SAFE",
                "DISTRESS",
                "SELF_HARM_RISK"
            } else "SAFE"

        except Exception as e:
            print("⚠️ Semantic risk tool fallback:", e)
            return "SAFE"

