import time
from typing import List, Dict


class EscalationState:
    def __init__(self):
        self.cooldown_until = 0.0
        self.consecutive_hits = 0
        self.recent_risk_signals: List[Dict] = []

    def record_signal(self, label: str):
        self.recent_risk_signals.append({
            "label": label,
            "timestamp": time.time()
        })

        # Keep last 10 only
        self.recent_risk_signals = self.recent_risk_signals[-10:]

    def in_cooldown(self) -> bool:
        return time.time() < self.cooldown_until

    def activate(self, level: str):
        now = time.time()
        if level == "HIGH":
            self.cooldown_until = now + 30 * 60
        elif level == "CRITICAL":
            self.cooldown_until = now + 60 * 60

        self.consecutive_hits = 0

    # -----------------------------
    # 🔁 SERIALIZATION
    # -----------------------------
    def to_dict(self) -> Dict:
        return {
            "cooldown_until": self.cooldown_until,
            "consecutive_hits": self.consecutive_hits,
            "recent_risk_signals": self.recent_risk_signals
        }

    @classmethod
    def from_dict(cls, data: Dict) -> "EscalationState":
        state = cls()
        state.cooldown_until = data.get("cooldown_until", 0.0)
        state.consecutive_hits = data.get("consecutive_hits", 0)
        state.recent_risk_signals = data.get("recent_risk_signals", [])
        return state
