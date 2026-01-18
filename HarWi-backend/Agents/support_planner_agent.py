from typing import Optional
from crewai import Agent, Crew, Task
from Services.gemini import gemini_llm


class SupportPlannerService:
    """
    Suggests structured, optional coping support
    (bullets, plans, or gentle guidance) based on user intent.
    """

    def __init__(self):
        self._agent: Optional[Agent] = None

    def _get_agent(self) -> Agent:
        if self._agent is None:
            self._agent = Agent(
                role="Mental Health Support Planner",
                goal="Provide structured, optional, non-judgmental support plans",
                backstory=(
                    "You help users by suggesting optional coping strategies, "
                    "light routines, or advice when they ask for it. "
                    "You never diagnose, never command, and never pressure."
                ),
                llm=gemini_llm,
                verbose=False
            )
        return self._agent

    def _detect_mode(self, user_message: str) -> str:
        text = user_message.lower()

        if any(k in text for k in ["weekly", "routine", "schedule", "plan"]):
            return "PLAN"

        if any(k in text for k in ["bullet", "points", "steps", "tips", "advice"]):
            return "BULLETS"

        if any(k in text for k in ["what should i do", "how can i cope"]):
            return "GUIDANCE"

        return "GENTLE_SUPPORT"

    def suggest(
        self,
        emotion_context: dict,
        user_message: Optional[str] = ""
    ) -> str:
        agent = self._get_agent()
        mode = self._detect_mode(user_message or "")

        task = Task(
            description=(
                f"User message:\n{user_message}\n\n"
                f"Emotional context:\n{emotion_context}\n\n"
                f"Requested mode: {mode}\n\n"
                "RULES:\n"
                "- Be optional and permission-based\n"
                "- Do NOT diagnose or command\n"
                "- Be practical and clear\n\n"

                "FORMAT RULES:\n"
                "If mode = PLAN:\n"
                "- Provide a simple 5–7 day weekly plan\n"
                "- Use day-wise bullet points\n"
                "- Keep tasks light and optional\n\n"

                "If mode = BULLETS:\n"
                "- Respond ONLY in bullet points\n"
                "- Provide 4–6 short actionable suggestions\n\n"

                "If mode = GUIDANCE:\n"
                "- Give 3–4 short steps\n"
                "- Use numbered points\n\n"

                "If mode = GENTLE_SUPPORT:\n"
                "- Give 1–2 gentle suggestions in bullet points\n"
            ),
            expected_output=(
                "A response that strictly follows the requested format "
                "and respects emotional safety."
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
                "If you’d like, we could explore one small step together—"
                "only if it feels okay for you."
            )

        return str(output).strip()

