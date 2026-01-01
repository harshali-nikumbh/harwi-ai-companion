
from crewai import Agent, Crew, Task
from Services.gemini import gemini_llm


class EscalationAgent:
    """
    Generates human-centered escalation responses.
    Escalation level is decided externally by EscalationEngine.
    """

    def __init__(self):
        self._agent = None  # lazy init

    def _get_agent(self):
        if self._agent is None:
            self._agent = Agent(
                role="Mental Health Crisis Support Agent",
                goal="Provide calm, empathetic, and supportive responses during escalation",
                backstory=(
                    "You support users during moments of emotional crisis. "
                    "You remain calm, non-judgmental, and encouraging. "
                    "You never present yourself as the only support. "
                    "You encourage real-world human help when appropriate."
                ),
                llm=gemini_llm,  # 🚀 real LLM only
                verbose=False
            )
        return self._agent

    def respond(self, user_message: str, escalation_level: str) -> str:
        """
        Generate response text based on escalation level.
        escalation_level: CHECK_IN | HIGH | CRITICAL
        """

        # 🧪 TEST MODE → deterministic, SAFE wording
    

        # 🚀 PRODUCTION MODE
        agent = self._get_agent()

        task = Task(
            description=(
                f"User message:\n{user_message}\n\n"
                f"Escalation level: {escalation_level}\n\n"
                "Response rules:\n"
                "- Be calm and empathetic\n"
                "- Do NOT shame or alarm\n"
                "- Do NOT give diagnosis\n"
                "- Do NOT present yourself as sole support\n"
                "- Encourage human support if level is HIGH or CRITICAL\n"
            ),
            expected_output=(
                "A calm, empathetic response appropriate to the escalation level, "
                "encouraging real-world support when needed."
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


 