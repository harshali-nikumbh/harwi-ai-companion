import json
import redis
from typing import Optional

from infra.state_store import EscalationStateStore
from Agents.escalation_state import EscalationState


class RedisStateStore(EscalationStateStore):
    """
    Redis-backed state store for production.
    Stores per-user escalation state.
    """

    def __init__(
        self,
        redis_url: str = "redis://localhost:6379/0",
        key_prefix: str = "harwi:escalation:",
        ttl_seconds: int = 60 * 60 * 24  # 24 hours
    ):
        self.redis = redis.from_url(redis_url, decode_responses=True)
        self.key_prefix = key_prefix
        self.ttl = ttl_seconds

    def _key(self, user_id: str) -> str:
        return f"{self.key_prefix}{user_id}"

    def get_state(self, user_id: str) -> EscalationState:
        key = self._key(user_id)
        raw = self.redis.get(key)

        if raw is None:
            return EscalationState()

        data = json.loads(raw)
        return EscalationState.from_dict(data)

    def save_state(self, user_id: str, state: EscalationState):
        key = self._key(user_id)
        payload = json.dumps(state.to_dict())

        self.redis.set(key, payload, ex=self.ttl)
