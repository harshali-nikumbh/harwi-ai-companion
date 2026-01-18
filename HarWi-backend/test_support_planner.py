from Agents.support_planner_agent import SupportPlannerService

planner = SupportPlannerService()

emotion_context = {
    "emotion": "sad",
    "confidence": 0.6
}

tests = [
    "Give me advice in bullet points",
    "Can you give me a weekly plan to feel better?",
    "What should I do when I feel low?",
    "I feel stressed"
]

for msg in tests:
    print("\n==============================")
    print("USER:", msg)
    print("PLANNER RESPONSE:\n")
    print(planner.suggest(emotion_context, msg))

