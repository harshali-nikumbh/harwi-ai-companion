from config.settings import TEST_MODE

# --- MOCK LLM (NO API CALLS) ---
class MockLLM:
    def call(self, *args, **kwargs):
        return "This is a mock response used in test mode."

# --- REAL LLM ---
from Services.gemini import gemini_llm


def get_llm():
    """
    Central LLM provider.
    This is the ONLY place that decides mock vs real.
    """
    if TEST_MODE:
        return MockLLM()
    return gemini_llm
