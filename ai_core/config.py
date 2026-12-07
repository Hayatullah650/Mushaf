import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()

def create_llm():
    return ChatGoogleGenerativeAI(
        model="gemini-3.1-flash",
        google_api_key=os.getenv("GOOGLE_API_KEY"),
    )