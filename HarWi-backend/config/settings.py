import os
from dotenv import load_dotenv

load_dotenv()

APP_ENV = os.getenv("APP_ENV", "production").lower()  
# values: test | development | production

TEST_MODE = APP_ENV == "test"
USE_MOCK_LLM = APP_ENV == "test"
