from fastapi import FastAPI
from pydantic import BaseModel, EmailStr
from pymongo import MongoClient
from datetime import datetime
from passlib.context import CryptContext
from fastapi import HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
from authlib.integrations.starlette_client import OAuth
from starlette.config import Config
from starlette.requests import Request
from starlette.middleware.sessions import SessionMiddleware
from fastapi.responses import RedirectResponse
from orchestrator.orchestrator import HarWiOrchestrator

orchestrator = HarWiOrchestrator()



class LoginRequest(BaseModel):
    email: str
    password: str


pwd_context = CryptContext(schemes=["bcrypt"], bcrypt__rounds=12)


def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, hashed)


app = FastAPI()

app.add_middleware(
    SessionMiddleware,
    secret_key="super-secret-session-key"
)
 
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:3000",
    "http://127.0.0.1:3000"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Mongo connection
MONGO_URL = os.getenv("MONGODB_URL", "mongodb://127.0.0.1:27017")
client = MongoClient(MONGO_URL)
db = client["harwi"]
users_collection = db["users"]

@app.get("/")
def root():
    return {"status": "Backend running & Mongo connected"}

class SignupRequest(BaseModel):
    name: str
    email: EmailStr   
    password: str





@app.post("/signup")
def signup(data: SignupRequest):
    try:
        print("Signup request received:", data)

        if len(data.password) < 6:
            raise HTTPException(
                status_code=400,
                detail="Password must be at least 6 characters"
            )

        if users_collection.find_one({"email": data.email}):
            raise HTTPException(status_code=400, detail="Email already registered")

        hashed = hash_password(data.password)

        user = {
            "name": data.name,
            "email": data.email,
            "password": hashed,
            "created_at": datetime.utcnow()
        }

        users_collection.insert_one(user)

        return {"message": "User created successfully"}

    except HTTPException:
        raise
    except Exception as e:
        print("SIGNUP ERROR:", e)
        raise HTTPException(status_code=500, detail="Signup failed")



@app.post("/login")
def login(data: LoginRequest):
    user = users_collection.find_one({"email": data.email})

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "message": "Login successful",
        "user": {
            "name": user["name"],
            "email": user["email"]
        }
    }






# ---------- GOOGLE OAUTH SETUP ----------

config = Config(".env")
oauth = OAuth(config)

oauth.register(
    name="google",
    client_id=config("GOOGLE_CLIENT_ID"),
    client_secret=config("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={
        "scope": "openid email profile"
    },
)


@app.get("/auth/google")
async def google_login(request: Request):
    redirect_uri = "http://127.0.0.1:8000/auth/google/callback"
    return await oauth.google.authorize_redirect(request, redirect_uri)

@app.get("/auth/google/callback")
async def google_callback(request: Request):

    try:
        token = await oauth.google.authorize_access_token(request)
        user_info = token.get("userinfo")

        if not user_info:
            raise HTTPException(status_code=400, detail="Google login failed")

        email = user_info["email"]
        name = user_info.get("name", "")

        # 🔍 Check if user exists
        user = users_collection.find_one({"email": email})

        if not user:
            # 🆕 Create user
            users_collection.insert_one({
                "name": name,
                "email": email,
                "password": None,
                "provider": "google",
                "created_at": datetime.utcnow()
            })

        # ✅ Redirect back to frontend
        return RedirectResponse(
    url=f"http://localhost:3000/auth-success?email={email}&name={name}"
)


    except Exception as e:
        print("GOOGLE AUTH ERROR:", e)
        raise HTTPException(status_code=500, detail="Google authentication failed")


class ChatRequest(BaseModel):
    user_id: str
    message: str

@app.post("/chat")
def chat(request: ChatRequest):
    response = orchestrator.handle_message(
        user_message=request.message,
        user_id=request.user_id
    )
    return response