import json
import os
from typing import Dict

MEMORY_DIR = "user_memory"


class MemoryService:
    def __init__(self):
        os.makedirs(MEMORY_DIR, exist_ok=True)

    def _file_path(self, user_id: str) -> str:
        return os.path.join(MEMORY_DIR, f"{user_id}.json")

    def load_memory(self, user_id: str) -> Dict:
        path = self._file_path(user_id)
        if not os.path.exists(path):
            return {
                "ongoing_issues": [],
                "preferences": [],
                "support_history": [],
                "risk_flags": []
            }
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)

    def save_memory(self, user_id: str, memory: Dict):
        with open(self._file_path(user_id), "w", encoding="utf-8") as f:
            json.dump(memory, f, indent=2)

    def forget_memory(self, user_id: str):
        path = self._file_path(user_id)
        if os.path.exists(path):
            os.remove(path)
