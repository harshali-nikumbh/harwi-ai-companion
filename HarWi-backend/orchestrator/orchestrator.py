from typing import Dict, Optional
import time
from config.settings import TEST_MODE

from Agents.conversation_agent import ConversationService
from Agents.emotional_agent import EmotionalService
from Agents.support_planner_agent import SupportPlannerService
from Agents.escalation_agent import EscalationAgent
from Agents.escalation_engine import EscalationEngine
from tools.semantic_risk_tool import SemanticRiskTool


class HarWiOrchestrator:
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

        start = time.time()

        # 1. Semantic safety
        semantic_label = self._semantic_label(user_message)

        # 2. Emotion
        if TEST_MODE:
            emotion_result = {
                "emotion": "sad",
                "risk_level": "medium",
                "confidence": 0.6
            }
        else:
            emotion_result = self.emotion.analyze(user_message, history)

        # normalize distress
        if semantic_label == "SAFE" and emotion_result["confidence"] > 0.4:
            semantic_label = "DISTRESS"

        # 3. Escalation decision
        decision = self.escalation_engine.decide(
            semantic_label,
            emotion_result["confidence"]
        )

        level = decision["level"]

        # 4. Response
        if level in ["HIGH", "CRITICAL"]:
            reply = self.escalation_agent.respond(user_message, level)
        else:
            reply = self.conversation.respond(user_message, emotion_result)

            if level == "CHECK_IN":
                reply += "\n\n" + self.support.suggest(emotion_result)

        return {
            "reply": reply,
            "meta": {
                "risk_level": level,
                "semantic_label": semantic_label,
                "emotion": emotion_result["emotion"],
                "latency_ms": int((time.time() - start) * 1000)
            }
        }

    def _semantic_label(self, text: str) -> str:
        lowered = text.lower()
        if "don't trust myself" in lowered:
            return "SELF_HARM_RISK"

        if TEST_MODE:
            return "DISTRESS"

        return self.semantic.run(text)
