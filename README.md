# NexPilot AI — Multi-Agent Autonomous Workspace

An advanced AI workspace platform where autonomous agents collaborate to summarize documents, schedule tasks, answer emails, generate reports, and manage workflows.
# Live Demo

https://nexpilot-ai.vercel.app/
## Tech Stack

**Frontend:** Next.js 16 · TypeScript · Tailwind CSS  
**Backend:** FastAPI · Python 3.12  
**AI:** Google Gemini 2.5 Flash 
**Agents:** LangChain · CrewAI  
**Storage:** PostgreSQL · Redis · ChromaDB / Pinecone  

## Features

- ChatGPT-style AI chat with real-time streaming (Gemini 2.5 Flash)
- Multi-agent system: DocBot, MailBot, ReportBot, SchedulerBot, ResearchBot, WorkflowBot
- Task scheduler with priority levels and agent assignment
- Live dashboard with real per-user stats
- JWT auth with signup/login
- RAG pipeline for document intelligence

## Quick Start

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000`

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and add your API keys:
```env
GEMINI_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here   # optional
```

```bash
uvicorn main:app --reload --port 8000
```



# System Architecture

```text
Frontend (Next.js)
        |
        v
FastAPI Backend APIs
        |
-----------------------------------
|          |          |            |
Auth      AI       Database      RAG
System   Services     Layer    Pipeline
        |
   Multi-Agent System
```



### Demo Login
- Email: `demo@nexpilot.ai`
- Password: `demo123`

# API Documentation

FastAPI Swagger Docs:

```text
http://127.0.0.1:8000/docs
```

# Folder Structure

```text
nexpilot-ai/
│
├── backend/
│   ├── venv/
│   ├── __pycache__/
│   ├── .env
│   ├── .env.example
│   ├── main.py
│   ├── requirements.txt
│   └── FastAPI/
│
├── frontend/
│   ├── .next/
│   ├── node_modules/
│   ├── app/
│   ├── components/
│   ├── dashboard/
│   ├── login/
│   ├── signup/
│   ├── public/
│   ├── .env.local
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── README.md
│
├── docs/
├── .gitignore
└── README.md
```


# License

MIT 
