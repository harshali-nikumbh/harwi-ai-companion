from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, EmailStr
from pymongo import MongoClient
from datetime import datetime
from passlib.context import CryptContext
from fastapi.middleware.cors import CORSMiddleware
from authlib.integrations.starlette_client import OAuth
from starlette.config import Config
from starlette.requests import Request
from starlette.middleware.sessions import SessionMiddleware
from fastapi.responses import RedirectResponse
from orchestrator.orchestrator import HarWiOrchestrator
from bson import ObjectId
from bson.errors import InvalidId

# ─────────────────────────────
# APP + ORCHESTRATOR
# ─────────────────────────────

app = FastAPI()
orchestrator = HarWiOrchestrator()

# ─────────────────────────────
# MIDDLEWARE
# ─────────────────────────────

app.add_middleware(
    SessionMiddleware,
    secret_key="CHANGE_THIS_TO_A_LONG_RANDOM_SECRET",
    same_site="lax",
    https_only=False  # localhost dev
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

# ─────────────────────────────
# DATABASE
# ─────────────────────────────

client = MongoClient("mongodb://127.0.0.1:27017")
db = client["harwi"]

users_collection = db["users"]
chats_collection = db["chats"]
messages_collection = db["messages"]

# ─────────────────────────────
# SECURITY
# ─────────────────────────────

pwd_context = CryptContext(schemes=["bcrypt"], bcrypt__rounds=12)

def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str):
    return pwd_context.verify(plain, hashed)

# ─────────────────────────────
# MODELS
# ─────────────────────────────

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class ChatRequest(BaseModel):
    user_id: str
    message: str
    chat_id: str | None = None

class RenameChatRequest(BaseModel):
    title: str

class PinChatRequest(BaseModel):
    pinned: bool

# ─────────────────────────────
# ROOT
# ─────────────────────────────

@app.get("/")
def root():
    return {"status": "Backend running & Mongo connected"}

# ─────────────────────────────
# AUTH
# ─────────────────────────────

@app.post("/signup")
def signup(data: SignupRequest):
    if users_collection.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    users_collection.insert_one({
        "name": data.name,
        "email": data.email,
        "password": hash_password(data.password),
        "created_at": datetime.utcnow()
    })

    return {"message": "User created successfully"}

@app.post("/login")
def login(data: LoginRequest):
    user = users_collection.find_one({"email": data.email})

    if not user or not user.get("password"):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return {
        "message": "Login successful",
        "user": {
            "name": user["name"],
            "email": user["email"]
        }
    }

# ─────────────────────────────
# GOOGLE OAUTH (AUTHLIB 1.6.x FIXED)
# ─────────────────────────────

config = Config(".env")
oauth = OAuth(config)

oauth.register(
    name="google",
    client_id=config("GOOGLE_CLIENT_ID"),
    client_secret=config("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"},
)

@app.get("/auth/google")
async def google_login(request: Request):
    redirect_uri = "http://127.0.0.1:8000/auth/google/callback"
    return await oauth.google.authorize_redirect(request, redirect_uri)

@app.get("/auth/google/callback")
async def google_callback(request: Request):
    try:
        token = await oauth.google.authorize_access_token(request)

        # ✅ CORRECT way in Authlib
        user_info = await oauth.google.userinfo(token=token)

        if not user_info:
            raise HTTPException(status_code=400, detail="Google login failed")

        email = user_info.get("email")
        name = user_info.get("name", "")

        if not email:
            raise HTTPException(status_code=400, detail="Email not received")

        if not users_collection.find_one({"email": email}):
            users_collection.insert_one({
                "name": name,
                "email": email,
                "password": None,
                "provider": "google",
                "created_at": datetime.utcnow()
            })

        return RedirectResponse(
            url=f"http://localhost:3000/auth-success?email={email}&name={name}"
        )

    except Exception as e:
        print("GOOGLE AUTH ERROR:", e)
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────
# CHAT HELPERS
# ─────────────────────────────

def create_chat(user_id: str, first_message: str) -> str:
    result = chats_collection.insert_one({
        "user_id": user_id,
        "title": first_message[:40],
        "pinned": False,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    })
    return str(result.inserted_id)

def save_message(chat_id: str, role: str, content: str):
    messages_collection.insert_one({
        "chat_id": ObjectId(chat_id),
        "role": role,
        "content": content,
        "timestamp": datetime.utcnow()
    })

# ─────────────────────────────
# CHAT ENDPOINT (LLM SAFE)
# ─────────────────────────────

@app.post("/api/chat")
def chat(request: ChatRequest):
    chat_id = request.chat_id or create_chat(
        request.user_id,
        request.message
    )

    save_message(chat_id, "user", request.message)

    # 🔥 DO NOT swallow orchestrator logic
    response = orchestrator.handle_message(
        user_message=request.message,
        user_id=request.user_id
    )

    reply = response.get("reply", "I’m here with you.")

    save_message(chat_id, "assistant", reply)

    chats_collection.update_one(
        {"_id": ObjectId(chat_id)},
        {"$set": {"updated_at": datetime.utcnow()}}
    )

    return {
        "chat_id": chat_id,
        "reply": reply,
        "meta": response.get("meta", {})
    }

# ─────────────────────────────
# CHAT HISTORY
# ─────────────────────────────

@app.get("/chats")
def get_user_chats(user_id: str):
    chats = chats_collection.find(
        {"user_id": user_id}
    ).sort("updated_at", -1)

    return [
        {
            "chat_id": str(chat["_id"]),
            "title": chat["title"],
            "pinned": chat.get("pinned", False)
        }
        for chat in chats
    ]

@app.get("/chats/{chat_id}")
def get_chat_messages(chat_id: str):
    try:
        oid = ObjectId(chat_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid chat ID")

    messages = messages_collection.find(
        {"chat_id": oid}
    ).sort("timestamp", 1)

    return [
        {
            "role": m["role"],
            "content": m["content"],
            "timestamp": m["timestamp"].isoformat()
        }
        for m in messages
    ]

@app.delete("/chats/{chat_id}")
def delete_chat(chat_id: str):
    try:
        oid = ObjectId(chat_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid chat ID")

    messages_collection.delete_many({"chat_id": oid})
    chats_collection.delete_one({"_id": oid})

    return {"status": "deleted"}

@app.put("/chats/{chat_id}")
def rename_chat(chat_id: str, data: RenameChatRequest):
    chats_collection.update_one(
        {"_id": ObjectId(chat_id)},
        {"$set": {"title": data.title, "updated_at": datetime.utcnow()}}
    )
    return {"message": "Chat renamed"}

@app.put("/chats/{chat_id}/pin")
def pin_chat(chat_id: str, data: PinChatRequest):
    chats_collection.update_one(
        {"_id": ObjectId(chat_id)},
        {"$set": {"pinned": data.pinned, "updated_at": datetime.utcnow()}}
    )
    return {"message": "Pin updated"}
