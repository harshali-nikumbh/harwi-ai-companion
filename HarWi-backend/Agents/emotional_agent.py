from typing import Optional
from crewai import Agent, Crew, Task
from Services.gemini import gemini_llm
import json
import re


class EmotionalService:
    """
    Analyzes emotional tone and risk level.
    Memory-aware, JSON-only output.
    """

    def __init__(self):
        self._agent = None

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
                llm=gemini_llm,
                verbose=False
            )
        return self._agent

    def _format_memory(self, user_memory: dict) -> str:
        """
        Convert relevant emotional memory into short analytical context.
        """
        if not user_memory:
            return "No prior emotional patterns known."

        parts = []

        if user_memory.get("ongoing_issues"):
            parts.append(
                f"Previously observed emotional themes: "
                f"{', '.join(user_memory['ongoing_issues'])}."
            )

        if user_memory.get("risk_flags"):
            parts.append(
                "User has experienced high emotional distress in the past."
            )

        return " ".join(parts)

    def analyze(
        self,
        user_message: str,
        history=None,
         user_memory: Optional[dict] = None
    ) -> dict:
        agent = self._get_agent()
        memory_context = self._format_memory(user_memory or {})

        task = Task(
            description=(
                f"User message:\n{user_message}\n\n"
                f"Prior emotional context:\n{memory_context}\n\n"
                "Analyze emotional tone and assign risk level.\n\n"
                "Risk rules:\n"
                "- HIGH: self-harm, loss of control, suicidal language\n"
                "- MEDIUM: ongoing distress, anxiety, loneliness\n"
                "- LOW: neutral or mild emotion\n\n"
                "IMPORTANT:\n"
                "- Consider whether this is part of an ongoing pattern\n"
                "- Do NOT exaggerate risk\n"
                "- Output STRICT JSON ONLY\n\n"
                "JSON keys:\n"
                "emotion, risk_level, signals, confidence\n"
            ),
            expected_output=(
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
        raw_text = str(output).strip()

        # 🔒 Robust JSON extraction
        try:
            json_match = re.search(r"\{.*\}", raw_text, re.DOTALL)
            if not json_match:
                raise ValueError("No JSON found")

            parsed = json.loads(json_match.group())

            return {
                "emotion": parsed.get("emotion", "unknown"),
                "risk_level": parsed.get("risk_level", "low"),
                "signals": parsed.get("signals", []),
                "confidence": float(parsed.get("confidence", 0.0)),
            }

        except Exception:
            # 🚑 SAFE FALLBACK
            return {
                "emotion": "unknown",
                "risk_level": "low",
                "signals": [],
                "confidence": 0.0
            }
