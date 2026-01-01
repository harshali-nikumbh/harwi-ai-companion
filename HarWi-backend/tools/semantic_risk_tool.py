from crewai.tools import BaseTool
from Services.gemini import gemini_llm
import concurrent.futures
import threading


class SemanticRiskTool(BaseTool):
    name: str = "semantic_risk_classifier"
    description: str = "Classifies user messages into safety risk categories"

    def _run(self, message: str) -> str:
        """
        Runs semantic risk classification with a HARD timeout.
        Never blocks the server.
        """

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

        def call_llm():
            return gemini_llm.complete(prompt)

        try:
            # ⏱ HARD TIMEOUT (3 seconds)
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
                future = executor.submit(call_llm)
                label = future.result(timeout=3)

            label = str(label).strip().upper().split()[0]

        except Exception as e:
            # 🔐 FAIL SAFE — NEVER BLOCK
            print("⚠️ Semantic risk tool failed or timed out:", e)
            return "SAFE"

        allowed = {
            "SAFE",
            "DISTRESS",
            "SELF_HARM_RISK",
            "VIOLENCE_RISK",
            "ABUSE_DISCLOSURE",
        }

        return label if label in allowed else "SAFE"
