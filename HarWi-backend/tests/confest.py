import os
import pytest


@pytest.fixture(autouse=True)
def enable_mock_llm():
    """
    Automatically enable mock mode for all tests.
    """
    os.environ["USE_MOCK_LLM"] = "false"
