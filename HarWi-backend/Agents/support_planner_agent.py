from config.settings import USE_MOCK_LLM
from crewai import Agent, Crew, Task
from Services.gemini import gemini_llm


class SupportPlannerService:
    """
    Suggests gentle, optional coping steps.
    """

    def __init__(self):
        self._agent = None  # lazy initialization

    def _get_agent(self):
        if self._agent is None:
            self._agent = Agent(
                role="Support Planning Agent",
                goal="Suggest gentle coping strategies",
                backstory=(
                    "You suggest optional, gentle coping steps. "
                    "You do not command or pressure the user."
                ),
                llm=gemini_llm,  # 🚀 real LLM only
                verbose=False
            )
        return self._agent

    def suggest(self, emotion_context: dict) -> str:
        # 🧪 TEST MODE → deterministic response
        if USE_MOCK_LLM:
            return (
                "If it feels okay, you might try taking a few slow breaths or "
                "doing something small that usually brings a bit of comfort."
            )

        # 🚀 PRODUCTION MODE
        agent = self._get_agent()

        task = Task(
            description=(
                f"Emotional context:\n{emotion_context}\n\n"
                "Suggest at most TWO gentle, optional coping ideas.\n"
                "Use permission-based language.\n"
                "No commands. No diagnosis."
            ),
            expected_output=(
                "A short paragraph with 1–2 optional coping suggestions "
                "using gentle, non-pressuring language."
            ),
            agent=agent
        )

        crew = Crew(
            agents=[agent],
            tasks=[task],
            verbose=False
        )

        output = crew.kickoff()
        return output.raw.strip() if hasattr(output, "raw") else str(output).strip()

