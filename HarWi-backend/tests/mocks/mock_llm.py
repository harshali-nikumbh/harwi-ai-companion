class MockLLM:
    def invoke(self, prompt):
        return {
            "text": "Mock response for testing",
            "emotion": "neutral",
            "risk": "low"
        }
