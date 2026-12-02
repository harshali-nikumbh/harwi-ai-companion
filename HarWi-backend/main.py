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
from typing import Optional
from uuid import uuid4
from bson import ObjectId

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
chats_collection = db["chats"]

@app.get("/")
def root():
    return {"status": "Backend running & Mongo connected"}

class SignupRequest(BaseModel):
    name: str
    email: EmailStr   
    password: str



from typing import Literal

class AgeGroupRequest(BaseModel):
    email: EmailStr
    age_group: Literal["8-12", "13-18", "19-24", "25+"]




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
            "email": user["email"],
            "age_group": user.get("age_group")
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
                "age_group": None,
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



@app.get("/age-group")
def get_age_group(email: EmailStr):
    user = users_collection.find_one(
        {"email": str(email)},
        {"age_group": 1, "_id": 0}
    )

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {"age_group": user.get("age_group")}


@app.post("/age-group")
def save_age_group(data: AgeGroupRequest):
    result = users_collection.update_one(
        {"email": str(data.email)},
        {"$set": {"age_group": data.age_group}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "message": "Age group saved successfully",
        "age_group": data.age_group
    }



# ---------- CHAT HISTORY ----------

class ChatMessageRequest(BaseModel):
    user_id: str
    message: str
    chat_id: Optional[str] = None


class RenameChatRequest(BaseModel):
    title: str


class PinChatRequest(BaseModel):
    pinned: bool


@app.post("/api/chat")
def api_chat(request: ChatMessageRequest):
    user_id = request.user_id.strip().lower()
    message = request.message.strip()

    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    if user_id == "anonymous":
        raise HTTPException(
            status_code=401,
            detail="Please log in before chatting"
        )

    chat = None

    if request.chat_id:
        chat = chats_collection.find_one({
            "chat_id": request.chat_id,
            "user_id": user_id
        })

        if not chat:
            raise HTTPException(status_code=404, detail="Chat not found")

    else:
        chat_id = str(uuid4())
        now = datetime.utcnow()

        chat = {
            "chat_id": chat_id,
            "user_id": user_id,
            "title": message[:40],
            "pinned": False,
            "messages": [],
            "created_at": now,
            "updated_at": now
        }

        chats_collection.insert_one(chat)

    history = [
        {
            "role": item["role"],
            "content": item["content"]
        }
        for item in chat.get("messages", [])
    ]

    chats_collection.update_one(
        {"chat_id": chat["chat_id"], "user_id": user_id},
        {
            "$push": {
                "messages": {
                    "role": "user",
                    "content": message,
                    "timestamp": datetime.utcnow()
                }
            },
            "$set": {"updated_at": datetime.utcnow()}
        }
    )

    try:
        result = orchestrator.handle_message(
            user_message=message,
            user_id=user_id,
            history=history
        )

        reply = result["reply"]

    except Exception as e:
        print("CHAT ERROR:", e)

        # Remove the user message if generating the reply failed.
        chats_collection.update_one(
            {"chat_id": chat["chat_id"], "user_id": user_id},
            {"$pop": {"messages": 1}}
        )

        raise HTTPException(
            status_code=500,
            detail="Could not generate a reply"
        )

    chats_collection.update_one(
        {"chat_id": chat["chat_id"], "user_id": user_id},
        {
            "$push": {
                "messages": {
                    "role": "assistant",
                    "content": reply,
                    "timestamp": datetime.utcnow()
                }
            },
            "$set": {"updated_at": datetime.utcnow()}
        }
    )

    return {
        "chat_id": chat["chat_id"],
        "title": chat["title"],
        "reply": reply
    }


@app.get("/chats")
def get_chats(user_id: str):
    user_id = user_id.strip().lower()

    chats = chats_collection.find(
        {"user_id": user_id},
        {
            "_id": 0,
            "chat_id": 1,
            "title": 1,
            "pinned": 1,
            "updated_at": 1
        }
    ).sort([
        ("pinned", -1),
        ("updated_at", -1)
    ])

    return list(chats)


@app.get("/chats/{chat_id}")
def get_chat(chat_id: str):
    chat = chats_collection.find_one(
        {"chat_id": chat_id},
        {"_id": 0, "messages": 1}
    )

    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")

    return chat.get("messages", [])


@app.put("/chats/{chat_id}")
def rename_chat(chat_id: str, request: RenameChatRequest):
    title = request.title.strip()

    if not title:
        raise HTTPException(status_code=400, detail="Title cannot be empty")

    result = chats_collection.update_one(
        {"chat_id": chat_id},
        {"$set": {"title": title, "updated_at": datetime.utcnow()}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Chat not found")

    return {"message": "Chat renamed successfully", "title": title}


@app.put("/chats/{chat_id}/pin")
def pin_chat(chat_id: str, request: PinChatRequest):
    result = chats_collection.update_one(
        {"chat_id": chat_id},
        {"$set": {"pinned": request.pinned}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Chat not found")

    return {"message": "Pin status updated", "pinned": request.pinned}


@app.delete("/chats/{chat_id}")
def delete_chat(chat_id: str):
    result = chats_collection.delete_one({"chat_id": chat_id})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Chat not found")

    return {"message": "Chat deleted successfully"}