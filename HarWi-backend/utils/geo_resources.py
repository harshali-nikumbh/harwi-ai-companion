

def get_resources(country="India"):
    if country == "India":
        return {
            "crisis_helpline": {
                "name": "AASRA",
                "contact": "+91-9820466726",
                "availability": "24x7"
            },
            "therapists": [
                {
                    "name": "iCall (TISS)",
                    "type": "Free counselling service",
                    "contact": "9152987821",
                    "mode": "Call / Email"
                },
                {
                    "name": "MindPeers",
                    "type": "Online therapy platform",
                    "contact": "https://mindpeers.co",
                    "mode": "Chat / Video"
                },
                {
                    "name": "BetterLYF",
                    "type": "Online counselling",
                    "contact": "https://www.betterlyf.com",
                    "mode": "Chat / Video"
                }
            ],
            "emergency": "112"
        }

    # Global fallback
    return {
        "crisis_helpline": {
            "name": "988 Suicide & Crisis Lifeline",
            "contact": "988",
            "availability": "24x7"
        },
        "therapists": [
            {
                "name": "BetterHelp",
                "type": "Online therapy",
                "contact": "https://www.betterhelp.com",
                "mode": "Chat / Video"
            }
        ],
        "emergency": "911"
    }
