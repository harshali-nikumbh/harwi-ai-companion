# 🌿 HarWi — A Calm, Judgment-Free AI Support Companion

HarWi is a web-based AI support platform designed to provide a **safe, calm, and non-judgmental space** for users to express their thoughts and emotions.  
It focuses on **emotional comfort, gentle interaction, and privacy-first design**, rather than clinical diagnosis.

> ⚠️ **Disclaimer:** HarWi is **not a replacement for professional mental health care**.  
> If you are in immediate distress, please seek help from a qualified professional or trusted individual.

---

## ✨ Features

- 💬 AI-powered conversational support  
- 🌱 Calm, minimal UI to reduce emotional overwhelm  
- 🗂 Persistent chat history (create, rename, pin & delete chats)  
- 🔐 User authentication (Signup, Login, Google OAuth)  
- 🕊 Gentle nudges after silence for emotional reassurance  
- ⌛ Typing indicators & message timestamps  
- 📱 Fully responsive design  
- 🔒 Privacy-focused conversations  

---

## 🎯 Problem Statement

Many individuals hesitate to express their emotions due to fear of judgment or lack of immediate support.  
HarWi addresses this by offering:

- A **safe first step** to talk about feelings  
- A **judgment-free listening space**  
- Support without pressure to “say the right thing”  

---

## 🛠 Tech Stack

### Frontend
- **Next.js (App Router)**
- **React + TypeScript**
- **Tailwind CSS**
- **Custom React Hooks**
- **Smooth UI animations & transitions**

### Backend
- **FastAPI**
- **REST APIs**
- **Chat persistence using unique chat IDs**
- **User-based chat storage**

### Utilities
- **LocalStorage** (auth persistence)
- **React Hot Toast** (notifications)

---

## 🧩 Project Structure (Simplified)

```text
src/
├── app/
│   ├── page.tsx        # Landing page & chat interface
│   ├── components/     # Reusable UI components
│   ├── hooks/          # Custom hooks (auth, chat, animations)
│
├── public/
│   ├── hero/           # Landing visuals
│   ├── help/           # Topic illustrations
│   ├── sounds/         # UI sound effects

```
---

## 🚀 How It Works

1. User signs up or logs in  
2. Starts a new chat or selects an existing conversation  
3. Messages are sent to the backend AI endpoint  
4. Responses are displayed with typing indicators  
5. Conversations are stored and can be managed later  

---

## 🎨 UX & Design Principles

- Soft color palette for emotional comfort  
- Minimal cognitive load  
- No intrusive alerts or pressure  
- Gentle prompts instead of forced guidance  

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repository
```bash
git clone https://github.com/your-username/harwi.git
cd harwi
```
### 2️⃣ Install dependencies
```bash
npm install
```
### 3️⃣ Run the frontend
```bash
npm run dev
```
### 4️⃣ Run the backend (FastAPI)
```bash
uvicorn main:app --reload
```
---

## 🔮 Future Enhancements

- Emotion trend analysis  
- Journaling mode  
- Crisis redirection support  
- Voice-based interaction  
- Cloud deployment with encryption  

---

## 🌿 Built By

HarWi was thoughtfully designed and developed by:

**Harshali Nikumbh** — Frontend, UX & Interaction Design  
**Manaswi Shirbhate** — Backend & System Architecture  

With a focus on calm, care, and human-centered design 💚
