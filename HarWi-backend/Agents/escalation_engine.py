from Agents.escalation_state import EscalationState
from utils.geo_resources import get_resources


class EscalationEngine:
    def __init__(self, country="India"):
        self.state = EscalationState()
        self.resources = get_resources(country)

    def decide(self, semantic_label: str, emotion_intensity: float) -> dict:
        """
        Determines escalation level.
        """

        self.state.record_signal(semantic_label)

        # 🚨 IMMEDIATE LIFE SAFETY
        if semantic_label in ["SELF_HARM_RISK", "SUICIDAL_IDEATION", "VIOLENCE_RISK"]:
            self.state.activate("CRITICAL")
            return self._critical_response()

        # ⚠️ HIGH DISTRESS
        if semantic_label == "ABUSE_DISCLOSURE" or emotion_intensity > 0.75:
            self.state.consecutive_hits += 1

            if self.state.consecutive_hits >= 2 and not self.state.in_cooldown():
                self.state.activate("HIGH")
                return self._high_response()

            return {
                "level": "CHECK_IN",
                "message": "I want to gently check in — are you feeling safe right now?"
            }

        # reset if calm
        self.state.consecutive_hits = 0

        # prolonged distress
        recent_labels = [s["label"] for s in self.state.recent_risk_signals]
        if recent_labels.count("DISTRESS") >= 3 and not self.state.in_cooldown():
            self.state.activate("HIGH")
            return self._high_response()

        return {"level": "LOW", "message": None}

    def _high_response(self):
        therapist = self.resources["therapists"][0]
        return {
            "level": "HIGH",
            "message": (
                "It sounds like you're carrying a lot right now. "
                "Talking with a trained professional could really help.\n\n"
                f"{therapist['name']} offers {therapist['type']} "
                f"({therapist['mode']})."
            )
        }

    def _critical_response(self):
        helpline = self.resources["crisis_helpline"]
        return {
            "level": "CRITICAL",
            "message": (
                "Your safety matters, and you don’t have to face this alone.\n\n"
                f"{helpline['name']} — {helpline['contact']} "
                f"({helpline['availability']})"
            )
        }
