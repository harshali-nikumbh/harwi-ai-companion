from config.settings import USE_MOCK_LLM
from crewai import Agent, Crew, Task
from Services.gemini import gemini_llm
import json


class EmotionalService:
    """
    Analyzes emotional tone and risk level.
    Outputs structured JSON only.
    """

    def __init__(self):
        self._agent = None  # lazy initialization

    def _get_agent(self):
        if self._agent is None:
            self._agent = Agent(
                role="Emotional Analysis Agent",
                goal="Analyze emotional tone and risk level from text",
                backstory=(
                    "You analyze user text to detect emotional tone and risk. "
                    "You never speak to the user. "
                    "You never give advice or diagnosis. "
                    "You only output structured JSON."
                ),
                llm=gemini_llm,  # 🚀 real LLM only
                verbose=False
            )
        return self._agent

    def analyze(self, user_message: str, history=None) -> dict:
        # 🧪 TEST MODE → deterministic output
        if USE_MOCK_LLM:
            return {
                "emotion": "lonely",
                "risk_level": "medium",
                "signals": ["lonely", "tired"],
                "confidence": 0.6
            }

        # 🚀 PRODUCTION MODE
        agent = self._get_agent()

        task = Task(
            description=(
                f"User message:\n{user_message}\n\n"
                "Analyze emotional tone and assign risk level.\n"
                "Risk rules:\n"
                "- HIGH: self-harm, loss of control, suicidal language\n"
                "- MEDIUM: distress, loneliness, anxiety\n"
                "- LOW: neutral or mild emotion\n\n"
                "Output STRICT JSON with keys:\n"
                "emotion, risk_level, signals, confidence"
            ),
            expected_output=(
                "A JSON object like:\n"
                "{"
                "\"emotion\": \"lonely\", "
                "\"risk_level\": \"medium\", "
                "\"signals\": [\"keyword\"], "
                "\"confidence\": 0.7"
                "}"
            ),
            agent=agent
        )

        crew = Crew(
            agents=[agent],
            tasks=[task],
            verbose=False
        )

        output = crew.kickoff()
        raw = output.raw if hasattr(output, "raw") else str(output)

        try:
            return json.loads(raw)
        except Exception:
            return {
                "emotion": "unknown",
                "risk_level": "low",
                "signals": [],
                "confidence": 0.0
            }
