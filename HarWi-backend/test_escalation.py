from Agents.escalation_agent import EscalationAgent

agent = EscalationAgent(test_mode=True)

response = agent.respond(
    user_message="I feel like dying",
    escalation_level="CRITICAL",
    resource_message="AASRA Helpline: +91-9820466726 (24/7)"
)

print(response)

