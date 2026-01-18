HIGH_RISK_PHRASES = [
    "i want to die",
    "i feel like dying",
    "i want to kill myself",
    "kill myself",
    "end my life",
    "suicide",
    "no reason to live",
    "better off dead",
    "wish i was dead",
    "i want everything to stop",
    "i don't want to exist"
]

def override_semantic_label(user_message: str, semantic_label: str) -> str:
    text = user_message.lower()
    if any(k in text for k in HIGH_RISK_PHRASES):
        return "SELF_HARM_RISK"
    return semantic_label
