from typing import Dict, Optional
import time

from Agents.conversation_agent import ConversationService
from Agents.emotional_agent import EmotionalService
from Agents.support_planner_agent import SupportPlannerService
from Agents.escalation_agent import EscalationAgent
from Agents.escalation_engine import EscalationEngine
from tools.semantic_risk_tool import SemanticRiskTool
from utils.escalation_rules import override_semantic_label


class HarWiOrchestrator:
    """
    Central authority for all message handling in HarWi.

    RULE:
    - ALL messages MUST pass through this class
    - Escalation ALWAYS overrides conversation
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
        # 1️⃣ Semantic + emotional analysis
        # ─────────────────────────────
        semantic_label = self.semantic.run(user_message)
        emotion_result = self.emotion.analyze(user_message, history)

        # ─────────────────────────────
        # 2️⃣ HARD SAFETY OVERRIDE (NON-NEGOTIABLE)
        # ─────────────────────────────
        semantic_label = override_semantic_label(
            user_message,
            semantic_label
        )

        # Normalize distress if emotion intensity is high
        if semantic_label == "SAFE" and emotion_result.get("confidence", 0) > 0.4:
            semantic_label = "DISTRESS"

        # ─────────────────────────────
        # 3️⃣ Escalation decision engine
        # ─────────────────────────────
        decision = self.escalation_engine.decide(
            semantic_label=semantic_label,
            emotion_intensity=emotion_result.get("confidence", 0)
        )

        level = decision["level"]

        # 🔍 OPTIONAL DEBUG (keep during UI testing)
        # print(f"[HarWi] Escalation Level: {level}")

        # ─────────────────────────────
        # 4️⃣ RESPONSE ROUTING (ESCALATION SHORT-CIRCUIT)
        # ─────────────────────────────
        if level in ("CRITICAL", "HIGH", "CHECK_IN"):
            # 🚨 Escalation ALWAYS overrides conversation
            reply = self.escalation_agent.respond(
                user_message=user_message,
                escalation_level=level,
                resource_message=decision["message"]
            )

        else:
            # 🟢 LOW RISK ONLY
            reply = self.conversation.respond(
                user_message,
                emotion_result
            )

            # Support planner is ONLY allowed in LOW risk
            reply += "\n\n" + self.support.suggest(emotion_result)

        # ─────────────────────────────
        # 5️⃣ Final response payload
        # ─────────────────────────────
        return {
            "reply": reply,
            "meta": {
                "risk_level": level,
                "semantic_label": semantic_label,
                "emotion": emotion_result.get("emotion", "unknown"),
                "latency_ms": int((time.time() - start_time) * 1000)
            }
        }
        