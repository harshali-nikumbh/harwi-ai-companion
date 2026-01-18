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
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import status
from pydantic import BaseModel


orchestrator = HarWiOrchestrator()



class RenameChatRequest(BaseModel):
    title: str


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
client = MongoClient("mongodb://127.0.0.1:27017")
db = client["harwi"]
users_collection = db["users"]
chats_collection = db["chats"]
messages_collection = db["messages"]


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
    chat_id: str | None = None





def create_chat(user_id: str, first_message: str):
    chat = {
        "user_id": user_id,
        "title": first_message[:40],
        "pinned": False,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    result = chats_collection.insert_one(chat)
    return str(result.inserted_id)


def save_message(chat_id: str, role: str, content: str):
    messages_collection.insert_one({
        "chat_id": ObjectId(chat_id),
        "role": role,
        "content": content,
        "timestamp": datetime.utcnow()
    })


@app.post("/chat")
def chat(request: ChatRequest):

    # 1️⃣ Create or reuse chat
    if request.chat_id is None:
        chat_id = create_chat(request.user_id, request.message)
    else:
        chat_id = request.chat_id

    # 2️⃣ Save user message
    save_message(chat_id, "user", request.message)

    # 3️⃣ Get AI response (SAFE)
    try:
        response = orchestrator.handle_message(
            user_message=request.message,
            user_id=request.user_id
        )
        reply = response.get("reply", "")
    except Exception as e:
        print("AI ERROR:", e)
        reply = "⚠️ AI is temporarily unavailable. Your message was saved."

    # 4️⃣ Save assistant message (always)
    save_message(chat_id, "assistant", reply)

    # 5️⃣ Update chat timestamp
    chats_collection.update_one(
        {"_id": ObjectId(chat_id)},
        {"$set": {"updated_at": datetime.utcnow()}}
    )

    return {
        "chat_id": chat_id,
        "reply": reply
    }


from bson.errors import InvalidId

@app.get("/chats/{chat_id}")
def get_chat_messages(chat_id: str):
    try:
        chat_object_id = ObjectId(chat_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid chat ID")

    messages = messages_collection.find(
        {"chat_id": chat_object_id}
    ).sort("timestamp", 1)

    result = []
    for m in messages:
        result.append({
            "role": m["role"],
            "content": m["content"],
            "timestamp": m["timestamp"].isoformat()
        })

    return result





@app.get("/chats")
def get_user_chats(user_id: str):
    chats = chats_collection.find(
        {"user_id": user_id},
        {"title": 1, "pinned": 1, "created_at": 1}
    ).sort("updated_at", -1)

    return [
        {
            "chat_id": str(chat["_id"]),
            "title": chat["title"],
            "pinned": chat.get("pinned", False)  
        }
        for chat in chats
    ]



@app.delete("/chats/{chat_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chat(chat_id: str):
    try:
        chat_object_id = ObjectId(chat_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid chat ID")

    # 1️⃣ Delete all messages of this chat
    messages_collection.delete_many({"chat_id": chat_object_id})

    # 2️⃣ Delete the chat itself
    result = chats_collection.delete_one({"_id": chat_object_id})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Chat not found")

    return



@app.delete("/chats/{chat_id}")
def delete_chat(chat_id: str):
    try:
        chat_object_id = ObjectId(chat_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid chat ID")

    # delete messages first
    messages_collection.delete_many(
        {"chat_id": chat_object_id}
    )

    # delete chat
    result = chats_collection.delete_one(
        {"_id": chat_object_id}
    )

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Chat not found")

    return {"status": "deleted"}


@app.put("/chats/{chat_id}")
def rename_chat(chat_id: str, data: RenameChatRequest):
    try:
        result = chats_collection.update_one(
            {"_id": ObjectId(chat_id)},
            {
                "$set": {
                    "title": data.title,
                    "updated_at": datetime.utcnow()
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Chat not found")

        return {"message": "Chat renamed"}
    except Exception as e:
        print("RENAME ERROR:", e)
        raise HTTPException(status_code=500, detail="Rename failed")



class PinChatRequest(BaseModel):
    pinned: bool


@app.put("/chats/{chat_id}/pin")
def pin_chat(chat_id: str, data: PinChatRequest):
    try:
        result = chats_collection.update_one(
            {"_id": ObjectId(chat_id)},
            {
                "$set": {
                    "pinned": data.pinned,
                    "updated_at": datetime.utcnow()
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Chat not found")

        return {"message": "Pin updated"}

    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid chat ID")
