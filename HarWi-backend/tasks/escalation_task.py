from crewai import Task

def escalation_task(agent, user_message):
    return Task(
        description=(
            "Analyze the user's message for safety risk. "
            "Use the Semantic Risk Classifier tool. "
            "Return ONLY the risk label."
        ),
        agent=agent,
        expected_output="One of SAFE, DISTRESS, SELF_HARM_RISK, VIOLENCE_RISK, ABUSE_DISCLOSURE"
    )
