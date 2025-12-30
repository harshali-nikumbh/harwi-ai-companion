import os
import google.generativeai as genai

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-pro")

def emotion_agent(message: str) -> str:
    prompt = f"""
You are an empathetic emotional support assistant.
Understand the user's emotions and respond with empathy.
Do NOT give advice.

User message:
"{message}"
"""
    response = model.generate_content(prompt)
    return response.text
