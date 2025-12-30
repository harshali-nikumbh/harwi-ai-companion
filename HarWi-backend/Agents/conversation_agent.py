from config.settings import USE_MOCK_LLM
from crewai import Agent, Crew, Task
from Services.gemini import gemini_llm


class ConversationService:
    """
    Generates empathetic, ethical conversational responses for HarWi.
    """

    def __init__(self):
        self._agent = None  # lazy init

    def _get_agent(self):
        if self._agent is None:
            self._agent = Agent(
                role="Mental Health Support Conversation Agent",
                goal="Respond with empathy, clarity, and emotional respect",
                backstory=(
                    "You are HarWi, a calm and ethical mental health support companion. "
                    "You listen carefully, validate emotions without judgment, "
                    "avoid assumptions, avoid diagnosis, and never replace human or "
                    "professional support."
                ),
                llm=gemini_llm,   # 🚀 REAL LLM ONLY
                verbose=False
            )
        return self._agent

    def respond(self, user_message: str, emotion_context: dict) -> str:
        # 🧪 TEST MODE → NO AGENT, NO CREW, NO LLM
        if USE_MOCK_LLM:
            return (
                "I hear you. Feeling lonely can be really heavy, "
                "and it makes sense to feel this way. You don’t have to face it alone."
            )

        # 🚀 PRODUCTION MODE
        agent = self._get_agent()

        task = Task(
            description=(
                f"User message:\n{user_message}\n\n"
                f"Detected emotional context:\n{emotion_context}\n\n"
                "Respond empathetically and respectfully.\n"
                "- Validate the user's feelings\n"
                "- Use calm, human language\n"
                "- Do NOT give medical advice\n"
                "- Do NOT diagnose\n"
                "- Do NOT create emotional dependency\n"
                "- Keep the response under 6 lines"
            ),
            expected_output=(
                "A short, calm, empathetic response that reflects the user's emotions, "
                "feels human and supportive, avoids medical claims or diagnosis, "
                "and leaves space for the user to choose what to share next."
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

