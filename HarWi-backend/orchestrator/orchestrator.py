from typing import Dict, Optional
import time

import config.settings as settings

from Agents.conversation_agent import ConversationService
from Agents.emotional_agent import EmotionalService
from Agents.support_planner_agent import SupportPlannerService
from Agents.escalation_agent import EscalationAgent
from Agents.escalation_engine import EscalationEngine
from tools.semantic_risk_tool import SemanticRiskTool


class HarWiOrchestrator:
    """
    Central authority for all message handling in HarWi.
    This is the ONLY place where routing decisions are made.
    """

    def __init__(self, country: str = "India"):
        self.conversation = ConversationService()
        self.emotion = EmotionalService()
        self.support = SupportPlannerService()
        self.escalation_agent = EscalationAgent()
        self.escalation_engine = EscalationEngine(country)
        self.semantic = SemanticRiskTool()

    def handle_message(
        self,
        user_message: str,
        user_id: Optional[str] = None,
        history: Optional[list] = None
    ) -> Dict:

        start_time = time.time()

        # ─────────────────────────────
        # 0️⃣ GLOBAL MOCK (TEST ONLY)
        # ─────────────────────────────


        # ─────────────────────────────
        # 1️⃣ Semantic safety scan
        # ─────────────────────────────
        semantic_label = self._semantic_label(user_message)

        # ─────────────────────────────
        # 2️⃣ Emotional analysis
        # ─────────────────────────────
        emotion_result = self.emotion.analyze(user_message, history)

        # Normalize distress signals
        if semantic_label == "SAFE" and emotion_result["confidence"] > 0.4:
            semantic_label = "DISTRESS"

        # ─────────────────────────────
        # 3️⃣ Escalation decision
        # ─────────────────────────────
        decision = self.escalation_engine.decide(
            semantic_label,
            emotion_result["confidence"]
        )

        level = decision["level"]

        # ─────────────────────────────
        # 4️⃣ Response generation
        # ─────────────────────────────
        if level in ("HIGH", "CRITICAL"):
            reply = self.escalation_agent.respond(user_message, level)

        else:
            reply = self.conversation.respond(user_message, emotion_result)

            if level == "CHECK_IN":
                reply += "\n\n" + self.support.suggest(emotion_result)

        # ─────────────────────────────
        # 5️⃣ Final response
        # ─────────────────────────────
        return {
            "reply": reply,
            "meta": {
                "risk_level": level,
                "semantic_label": semantic_label,
                "emotion": emotion_result["emotion"],
                "latency_ms": int((time.time() - start_time) * 1000)
            }
        }

    # ─────────────────────────────
    # INTERNAL HELPERS
    # ─────────────────────────────
    def _semantic_label(self, text: str) -> str:
        lowered = text.lower()

        # Hard guardrails
        if "don't trust myself" in lowered:
            return "SELF_HARM_RISK"

        return self.semantic.run(text)

    def _mock_response(self, start_time: float) -> Dict:
        return {
            "reply": (
                "I hear you. Feeling lonely can be really heavy. "
                "You don’t have to face it alone."
            ),
            "meta": {
                "risk_level": "TEST",
                "semantic_label": "TEST",
                "emotion": "neutral",
                "latency_ms": int((time.time() - start_time) * 1000)
            }
        }
