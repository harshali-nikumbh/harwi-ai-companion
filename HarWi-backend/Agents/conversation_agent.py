from crewai import Agent, Crew, Task
from Services.gemini import gemini_llm


class ConversationService:
    """
    Generates empathetic, ethical conversational responses for HarWi,
    informed by long-term user memory.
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
                llm=gemini_llm,
                verbose=False
            )
        return self._agent

    def _format_memory(self, user_memory: dict) -> str:
        """
        Convert structured memory into a safe, short context string.
        """
        if not user_memory:
            return "No prior user context is available."

        parts = []

        if user_memory.get("ongoing_issues"):
            issues = ", ".join(user_memory["ongoing_issues"])
            parts.append(f"Ongoing issues previously mentioned: {issues}.")

        if user_memory.get("preferences"):
            prefs = ", ".join(user_memory["preferences"])
            parts.append(f"User preferences: {prefs}.")

        if user_memory.get("risk_flags"):
            parts.append(
                "Note: User has experienced high emotional distress in the past. "
                "Respond with extra care and avoid repetition."
            )

        return " ".join(parts)

    def respond(
        self,
        user_message: str,
        emotion_context: dict,
        user_memory: dict = None
    ) -> str:
        agent = self._get_agent()

        memory_context = self._format_memory(user_memory or {})

        task = Task(
            description=(
                f"User message:\n{user_message}\n\n"
                f"Detected emotional context:\n{emotion_context}\n\n"
                f"Long-term user context:\n{memory_context}\n\n"
                "RESPONSE RULES:\n"
                "- Be empathetic and emotionally validating\n"
                "- Acknowledge ongoing issues if relevant\n"
                "- Avoid repeating generic advice the user has likely heard before\n"
                "- Respect known user preferences when possible\n"
                "- Do NOT give medical advice\n"
                "- Do NOT diagnose\n"
                "- Do NOT create emotional dependency\n"
                "- Keep the response under 6 lines\n"
            ),
            expected_output=(
                "A short, calm, empathetic response that feels personal and aware "
                "of the user's ongoing context, without referencing memory explicitly, "
                "and leaves space for the user to continue sharing."
            ),
            agent=agent
        )

        crew = Crew(
            agents=[agent],
            tasks=[task],
            verbose=False
        )

        # CrewAI kickoff returns STRING
        output = crew.kickoff()
        return str(output).strip()



