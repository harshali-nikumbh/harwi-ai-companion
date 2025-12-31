# infra/state_store.py
from typing import Dict
from Agents.escalation_state import EscalationState


class EscalationStateStore:
    """
    In-memory state store (single-process).
    Safe for local dev, testing, and demo.
    """

    def __init__(self):
        self._store: Dict[str, EscalationState] = {}

    def get_state(self, user_id: str) -> EscalationState:
        if user_id not in self._store:
            self._store[user_id] = EscalationState()
        return self._store[user_id]

    def save_state(self, user_id: str, state: EscalationState):
        self._store[user_id] = state
