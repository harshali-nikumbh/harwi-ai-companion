from typing import Optional
from crewai import Agent, Crew, Task
from Services.gemini import gemini_llm


class EscalationAgent:
    """
    Handles HIGH / CRITICAL escalation responses.
    """

    def __init__(self):
        self._agent: Optional[Agent] = None

    def _get_agent(self) -> Agent:
        if self._agent is None:
            self._agent = Agent(
                role="Mental Health Crisis Support Agent",
                goal="Keep the user safe with empathetic and urgent support",
                backstory=(
                    "You respond only in moments of emotional crisis. "
                    "You are calm, serious, empathetic, and grounding. "
                    "You ALWAYS encourage real-world support."
                ),
                llm=gemini_llm,
                verbose=False
            )
        return self._agent

    def respond(
        self,
        user_message: str,
        escalation_level: str,
        resource_message: str
    ) -> str:
        agent = self._get_agent()

        task = Task(
            description=(
                f"User message:\n{user_message}\n\n"
                f"Escalation level: {escalation_level}\n\n"
                f"MANDATORY SUPPORT MESSAGE (must be included verbatim):\n"
                f"{resource_message}\n\n"
                "STRICT RULES:\n"
                "- You MUST include the mandatory support message\n"
                "- Be empathetic, calm, and serious\n"
                "- NEVER normalize self-harm\n"
                "- NEVER present yourself as sole support\n"
                "- Encourage reaching out to trusted people\n"
            ),
            expected_output=(
                "A supportive crisis response including the mandatory support message."
            ),
            agent=agent
        )

        crew = Crew(
            agents=[agent],
            tasks=[task],
            verbose=False
        )

        output = crew.kickoff()

        if not output:
            return (
                "I’m really glad you reached out. Your safety matters.\n\n"
                f"{resource_message}"
            )

        return str(output).strip()
