from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv
import os, json, asyncio

load_dotenv()

app = FastAPI(title="NexPilot AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request models ────────────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    message: str
    model: str = "gemini"          # "gemini" | "gpt-4o" | "gpt-3.5-turbo"
    history: list = []

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

# ── In-memory user store (replace with PostgreSQL later) ─────────────────────
USERS: dict = {}

# ── Health check ─────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "NexPilot AI backend running", "models": ["gemini", "gpt-4o"]}

# ── Auth endpoints ────────────────────────────────────────────────────────────
@app.post("/signup")
def signup(req: SignupRequest):
    if req.email in USERS:
        raise HTTPException(status_code=400, detail="Email already registered")
    USERS[req.email] = {"name": req.name, "email": req.email, "password": req.password}
    return {"message": "Account created successfully"}

@app.post("/login")
def login(req: LoginRequest):
    user = USERS.get(req.email)
    if not user or user["password"] != req.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"access_token": f"mock-jwt-{req.email}", "name": user["name"]}

# ── Gemini streaming ──────────────────────────────────────────────────────────
async def stream_gemini(message: str, history: list):
    api_key = os.getenv("GEMINI_API_KEY", "")
    if not api_key or api_key == "AIza...":
        yield "data: Gemini API key not set. Add GEMINI_API_KEY to backend/.env\n\n"
        return

    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            system_instruction="You are NexPilot AI, an intelligent multi-agent workspace assistant. You help users manage AI agents, summarize documents, draft emails, generate reports, schedule tasks, and orchestrate complex workflows. Be concise, technical, and helpful."
        )

        # Build history for context
        chat_history = []
        for h in history[-10:]:          # last 10 messages for context
            role = "user" if h.get("role") == "user" else "model"
            chat_history.append({"role": role, "parts": [h.get("content", "")]})

        chat = model.start_chat(history=chat_history)
        response = chat.send_message(message, stream=True)

        for chunk in response:
            text = chunk.text if hasattr(chunk, "text") else ""
            if text:
                # SSE format — escape newlines inside the data field
                safe = text.replace("\n", "\\n")
                yield f"data: {safe}\n\n"
                await asyncio.sleep(0)   # yield control so client receives chunks

    except Exception as e:
        err = str(e)
        if "429" in err or "quota" in err.lower() or "RESOURCE_EXHAUSTED" in err:
            yield "data: ⚠️ Gemini quota exceeded for this model.\\n\\nTry again in a few minutes, or the daily limit has been reached.\\n\\nYour key is valid — this is a rate limit issue on the free tier.\n\n"
        elif "API_KEY_INVALID" in err or "400" in err:
            yield "data: ⚠️ Gemini API key is invalid. Check GEMINI_API_KEY in backend/.env\n\n"
        else:
            yield f"data: Gemini error: {err[:200]}\n\n"

# ── OpenAI streaming ──────────────────────────────────────────────────────────
async def stream_openai(message: str, model: str, history: list):
    api_key = os.getenv("OPENAI_API_KEY", "")
    if not api_key or api_key == "sk-...":
        yield "data: OpenAI API key not set. Add OPENAI_API_KEY to backend/.env\n\n"
        return

    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key)

        messages = [
            {"role": "system", "content": "You are NexPilot AI, an intelligent multi-agent workspace assistant. You help users manage AI agents, summarize documents, draft emails, generate reports, schedule tasks, and orchestrate complex workflows. Be concise, technical, and helpful."}
        ]
        for h in history[-10:]:
            messages.append({"role": h.get("role", "user"), "content": h.get("content", "")})
        messages.append({"role": "user", "content": message})

        stream = client.chat.completions.create(
            model=model,
            messages=messages,
            stream=True,
        )
        for chunk in stream:
            delta = chunk.choices[0].delta.content or ""
            if delta:
                safe = delta.replace("\n", "\\n")
                yield f"data: {safe}\n\n"
                await asyncio.sleep(0)

    except Exception as e:
        err = str(e)
        if "429" in err or "quota" in err.lower() or "billing" in err.lower():
            yield "data: ⚠️ OpenAI quota exceeded or no billing set up.\\n\\nTo fix this:\\n1. Go to https://platform.openai.com/settings/billing\\n2. Add a payment method and purchase credits ($5 minimum)\\n3. Your key will work immediately after\\n\\nAlternatively, switch to **gemini-2.5-flash** in the model selector — it's working and free.\n\n"
        elif "401" in err or "invalid" in err.lower():
            yield "data: ⚠️ OpenAI API key is invalid. Check your key in backend/.env\n\n"
        else:
            yield f"data: OpenAI error: {err[:200]}\n\n"

# ── Main chat endpoint ────────────────────────────────────────────────────────
@app.post("/chat")
async def chat(req: ChatRequest):
    if req.model in ("gpt-4o", "gpt-3.5-turbo"):
        generator = stream_openai(req.message, req.model, req.history)
    else:
        generator = stream_gemini(req.message, req.history)

    return StreamingResponse(
        generator,
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        }
    )
