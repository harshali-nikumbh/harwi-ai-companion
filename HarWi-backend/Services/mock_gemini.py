class MockGeminiLLM:
    """
    Mock LLM for testing without API keys.
    """

    def call(self, *args, **kwargs):
        return (
            "I’m really glad you reached out. Your safety matters.\n\n"
            "AASRA Helpline: +91-9820466726 (24/7)\n\n"
            "If you can, please consider reaching out to someone you trust right now."
        )
