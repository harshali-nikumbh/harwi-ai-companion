from infra.state_store import EscalationStateStore
from Agents.escalation_state import EscalationState
import copy

class MemoryStateStore(EscalationStateStore):
    def __init__(self):
        # Dictionary to store user_id -> EscalationState object
        self._store = {}

    def get_state(self, user_id: str) -> EscalationState:
        # If user is new, initialize their safety state
        if user_id not in self._store:
            self._store[user_id] = EscalationState()
        
        # We return a COPY to simulate how a real Database (Redis) works
        # This prevents accidental "hidden" updates
        return copy.deepcopy(self._store[user_id])

    def save_state(self, user_id: str, state: EscalationState):
        self._store[user_id] = state

