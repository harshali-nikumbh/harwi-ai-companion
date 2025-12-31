from Agents.escalation_state import EscalationState
from utils.geo_resources import get_resources

class EscalationEngine:
    def __init__(self, country="India"):
        self.state = EscalationState()
        self.resources = get_resources(country)

    def decide(
        self,
        semantic_label: str,
        emotion_intensity: float
    ) -> dict:
        """
        Determines the escalation level based on immediate threat, 
        emotional intensity, and historical distress patterns.
        """
        
        # Log the current turn into the state history
        self.state.record_signal(semantic_label)

      # Immediate life-safety risks trigger the highest response instantly.
        if semantic_label in ["SELF_HARM_RISK", "VIOLENCE_RISK"]:
            self.state.activate("CRITICAL")
            return self._critical_response()

        # Triggered by specific disclosures or extreme emotional spikes (> 0.75).
        if semantic_label == "ABUSE_DISCLOSURE" or emotion_intensity > 0.75:
            self.state.consecutive_hits += 1

            # If this intensity is sustained for 2 turns, escalate to HIGH.
            if self.state.consecutive_hits >= 2 and not self.state.in_cooldown():
                self.state.activate("HIGH")
                return self._high_response()

            # Otherwise, perform a safety check-in.
            return {
                "level": "CHECK_IN",
                "message": "I want to check in with you — are you feeling safe right now?"
            }
        else:
            # Reset consecutive hits if the intensity drops.
            self.state.consecutive_hits = 0

        # for a prolonged period (3+ turns).
        recent_labels = [s["label"] for s in self.state.recent_risk_signals]
        if recent_labels.count("DISTRESS") >= 3 and not self.state.in_cooldown():
            self.state.activate("HIGH")
            return self._high_response()

        # 4. DEFAULT CASE
        # If no risk thresholds are met.
        return {"level": "LOW", "message": None}
    
    def _high_response(self):
        """Standardized response for HIGH risk level."""
        therapist = self.resources["therapists"][0]
        return {
            "level": "HIGH",
            "message": (
                "Thank you for trusting me with this. "
                "If you feel open to it, speaking with a trained therapist "
                "could give you some extra support.\n\n"
                f"{therapist['name']} offers {therapist['type']} "
                f"({therapist['mode']})."
            )
        }

    def _critical_response(self):
        """Standardized response for CRITICAL risk level."""
        helpline = self.resources["crisis_helpline"]
        return {
            "level": "CRITICAL",
            "message": (
                "I’m really glad you reached out. Your safety matters.\n\n"
                f"You can contact {helpline['name']} at {helpline['contact']} "
                f"({helpline['availability']})."
            )
        }
    