"use client";

import { useState, useRef, useEffect } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import {
  Bot, MessageSquare, LayoutDashboard, Settings, LogOut,
  Send, Zap, Brain, FileText, Mail, Calendar, BarChart3,
  TrendingUp, Users, CheckCircle, Sparkles, ChevronRight,
  Paperclip, Mic, RotateCcw, Copy, ThumbsUp, ThumbsDown, Menu, X,
  Plus, Trash2, Clock, Flag,
} from "lucide-react";
import NexLogo from "@/components/NexLogo";

// ─── Types ───────────────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  model?: string;
}

interface Agent {
  id: string;
  name: string;
  role: string;
  status: "active" | "idle" | "busy";
  color: string;
  icon: React.ElementType;
  tasksCompleted: number;
  description: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────
const AGENTS: Agent[] = [
  { id: "doc", name: "DocBot", role: "Document Summarizer", status: "active", color: "#6366f1", icon: FileText, tasksCompleted: 142, description: "Summarizes PDFs, reports, and long documents using RAG pipeline." },
  { id: "mail", name: "MailBot", role: "Email Assistant", status: "active", color: "#22c55e", icon: Mail, tasksCompleted: 89, description: "Drafts, categorizes, and responds to emails autonomously." },
  { id: "report", name: "ReportBot", role: "Report Generator", status: "busy", color: "#f59e0b", icon: BarChart3, tasksCompleted: 56, description: "Generates analytics reports and business insights on demand." },
  { id: "sched", name: "SchedulerBot", role: "Task Scheduler", status: "active", color: "#06b6d4", icon: Calendar, tasksCompleted: 203, description: "Manages calendars, deadlines, and automated task pipelines." },
  { id: "research", name: "ResearchBot", role: "Web Researcher", status: "idle", color: "#8b5cf6", icon: Brain, tasksCompleted: 77, description: "Searches the web and synthesizes information into structured reports." },
  { id: "workflow", name: "WorkflowBot", role: "Workflow Orchestrator", status: "active", color: "#ef4444", icon: Zap, tasksCompleted: 31, description: "Coordinates multi-agent pipelines and distributed task execution." },
];

const STATS_CONFIG = [
  { label: "Tasks Completed", key: "tasksCompleted", change: "all time", icon: CheckCircle, color: "#22c55e" },
  { label: "Active Agents", key: "activeAgents", change: "running", icon: Bot, color: "#6366f1" },
  { label: "Tasks Pending", key: "tasksPending", change: "in queue", icon: Zap, color: "#f59e0b" },
  { label: "Chats Today", key: "chatsToday", change: "this session", icon: Users, color: "#06b6d4" },
];

// ─── Real-time user data hook ─────────────────────────────────────────────────
function useUserData() {
  const getStats = () => {
    try {
      const tasks: any[] = JSON.parse(localStorage.getItem("nexpilot_tasks") || "[]");
      const messages: any[] = JSON.parse(localStorage.getItem("nexpilot_messages") || "[]");
      const completed = tasks.filter(t => t.done).length;
      const pending = tasks.filter(t => !t.done).length;
      const activeAgents = AGENTS.filter(a => a.status === "active").length;
      const chats = messages.filter(m => m.role === "user").length;
      return {
        tasksCompleted: completed.toString(),
        activeAgents: `${activeAgents} / ${AGENTS.length}`,
        tasksPending: pending.toString(),
        chatsToday: chats.toString(),
      };
    } catch {
      return { tasksCompleted: "0", activeAgents: "4 / 6", tasksPending: "0", chatsToday: "0" };
    }
  };

  const getActivity = () => {
    try {
      const tasks: any[] = JSON.parse(localStorage.getItem("nexpilot_tasks") || "[]");
      const messages: any[] = JSON.parse(localStorage.getItem("nexpilot_messages") || "[]");
      const activity: { task: string; agent: string; time: string; status: string }[] = [];

      // Last 3 completed tasks
      tasks.filter(t => t.done).slice(-3).reverse().forEach(t => {
        activity.push({ task: t.title, agent: t.agent, time: `Scheduled ${t.time}`, status: "done" });
      });

      // Last 2 user chat messages
      messages.filter(m => m.role === "user").slice(-2).reverse().forEach(m => {
        activity.push({ task: `Asked: "${m.content.slice(0, 40)}${m.content.length > 40 ? "..." : ""}"`, agent: "Gemini 2.5 Flash", time: "This session", status: "done" });
      });

      // Pending tasks show as in-progress
      tasks.filter(t => !t.done).slice(0, 2).forEach(t => {
        activity.push({ task: t.title, agent: t.agent, time: `Due ${t.time}`, status: "busy" });
      });

      return activity.slice(0, 5);
    } catch { return []; }
  };

  return { getStats, getActivity };
}

const SUGGESTED_PROMPTS = [
  "Summarize my latest documents",
  "Draft a reply to pending emails",
  "Generate a weekly performance report",
  "Schedule my tasks for tomorrow",
  "What did my agents do today?",
  "Analyze trends in my data",
];

// ─── Context-aware response engine ───────────────────────────────────────────
function generateResponse(input: string): string {
  const q = input.toLowerCase();

  // Greetings
  if (/^(hi|hello|hey|sup|yo|good\s*(morning|evening|afternoon))/.test(q)) {
    return "Hey! I'm NexPilot AI, your autonomous workspace assistant.\n\nI can help you with:\n• Summarizing documents via DocBot\n• Drafting and replying to emails via MailBot\n• Generating analytics reports via ReportBot\n• Scheduling tasks via SchedulerBot\n• Researching topics via ResearchBot\n• Orchestrating complex workflows via WorkflowBot\n\nWhat would you like to tackle first?";
  }

  // What can you do / capabilities
  if (/what (can|do) you|capabilities|features|help me with|what are you/.test(q)) {
    return "Here's what I can do for you:\n\n**Document Intelligence (DocBot)**\nUpload any PDF, report, or contract and I'll summarize it, extract key data, and answer questions about it using a RAG pipeline.\n\n**Email Automation (MailBot)**\nI read your inbox, draft context-aware replies, categorize threads, and flag urgent items — all autonomously.\n\n**Report Generation (ReportBot)**\nConnect your data sources and I'll generate weekly analytics, business insights, and executive summaries on a schedule.\n\n**Task Scheduling (SchedulerBot)**\nDescribe what needs to happen and when. I'll create tasks, set reminders, and coordinate across your team.\n\n**Web Research (ResearchBot)**\nGive me a topic and I'll search the web, synthesize information, and return a structured research brief.\n\n**Workflow Orchestration (WorkflowBot)**\nI coordinate multi-agent pipelines so complex, multi-step tasks run end-to-end without manual intervention.\n\nJust tell me what you need and I'll route it to the right agent.";
  }

  // Document / summarize
  if (/summar|document|pdf|report|contract|extract|read (the|my|a)/.test(q)) {
    return "I'll engage **DocBot** to handle this.\n\nDocBot uses a RAG (Retrieval-Augmented Generation) pipeline:\n1. Your document is chunked and embedded into a vector database (ChromaDB/Pinecone)\n2. Your question is embedded and matched against the most relevant chunks\n3. Those chunks are passed to GPT-4o as context\n4. DocBot returns a precise, grounded answer — not a hallucination\n\nTo summarize a document right now, you'd upload it via the Documents section (coming soon) or paste the text here and I'll process it inline.\n\nWant me to demonstrate with a sample document?";
  }

  // Email
  if (/email|inbox|reply|draft|mail|message|send/.test(q)) {
    return "I'll route this to **MailBot**.\n\nMailBot connects to your email provider (Gmail/Outlook) and:\n• Scans your inbox for unread and flagged messages\n• Categorizes them by urgency, topic, and sender\n• Drafts context-aware replies using your writing style\n• Flags anything that needs your personal attention\n\nIn a fully connected setup, MailBot runs every 15 minutes automatically. For now, paste an email thread here and I'll draft a reply for you.\n\nWhat's the email about?";
  }

  // Schedule / tasks / calendar
  if (/schedul|task|calendar|remind|deadline|plan|tomorrow|meeting|agenda/.test(q)) {
    return "**SchedulerBot** is on it.\n\nHere's how task scheduling works in NexPilot:\n1. You describe the task in plain English (e.g. \"Remind me to review the Q4 report at 3pm\")\n2. SchedulerBot parses the intent, extracts time/date, and creates a structured task\n3. It assigns the task to the right agent if automation is needed\n4. You get a notification when it's time or when the agent completes it\n\nYou can also use the **Task Scheduler** in the Overview tab to manually add, prioritize, and track tasks with agent assignments.\n\nWant me to create a task for you right now? Just tell me what and when.";
  }

  // Report / analytics / data
  if (/report|analytic|insight|metric|data|dashboard|performance|trend|chart/.test(q)) {
    return "I'll spin up **ReportBot** for this.\n\nReportBot can generate:\n• **Weekly performance summaries** — tasks completed, agent uptime, response times\n• **Business analytics** — trends, anomalies, and KPI tracking\n• **Executive briefs** — concise summaries for stakeholders\n• **Custom reports** — you define the metrics, ReportBot pulls and formats the data\n\nReports are generated using your connected data sources and formatted as structured markdown or exportable PDFs.\n\nHere's a quick snapshot of your workspace this week:\n• Tasks completed: 1,247 (+12% vs last week)\n• Active agents: 4 of 6\n• Average response time: 1.4s\n• Top performing agent: SchedulerBot (203 tasks)\n\nWant a full detailed report?";
  }

  // Research / search / find
  if (/research|search|find|look up|investigate|competitor|market|news/.test(q)) {
    return "**ResearchBot** will handle this.\n\nResearchBot's workflow:\n1. Breaks your query into targeted search terms\n2. Searches the web across multiple sources\n3. Filters for relevance, recency, and credibility\n4. Synthesizes findings into a structured brief with citations\n\nThis is powered by a combination of web search APIs and LLM summarization — so you get clean, readable output, not a wall of links.\n\nWhat topic do you want researched? Be as specific as possible for better results (e.g. \"competitor pricing for AI productivity tools in 2025\").";
  }

  // Agents / status
  if (/agent|bot|status|running|active|idle|busy/.test(q)) {
    return "Here's the current status of your AI agents:\n\n• **DocBot** — Active ✅ | 142 tasks completed\n• **MailBot** — Active ✅ | 89 tasks completed\n• **ReportBot** — Busy 🟡 | Currently generating a report\n• **SchedulerBot** — Active ✅ | 203 tasks completed\n• **ResearchBot** — Idle ⚪ | 77 tasks completed\n• **WorkflowBot** — Active ✅ | 31 tasks completed\n\nAll agents run on a distributed task pipeline. When you send a request, the orchestration layer routes it to the most appropriate agent based on intent classification.\n\nYou can configure, pause, or redeploy any agent from the **Agents** tab. Want to do that?";
  }

  // Workflow / automate / pipeline
  if (/workflow|automat|pipeline|orchestrat|coordinate|chain/.test(q)) {
    return "**WorkflowBot** handles multi-agent orchestration.\n\nHere's how a workflow pipeline works:\n\n```\nUser Request\n    ↓\nIntent Classification (LLM)\n    ↓\nTask Router → Agent 1 → Agent 2 → Agent N\n    ↓\nResult Aggregation\n    ↓\nFormatted Response\n```\n\nExample: \"Summarize my emails and schedule follow-ups\"\n1. MailBot reads and categorizes your inbox\n2. DocBot summarizes long email threads\n3. SchedulerBot creates follow-up tasks with deadlines\n4. WorkflowBot coordinates the handoffs and returns a unified result\n\nYou can define custom workflows in the Settings tab (coming soon). What workflow would you like to automate?";
  }

  // Memory / RAG / vector
  if (/memory|remember|context|rag|vector|pinecone|chroma|embedding/.test(q)) {
    return "NexPilot uses a **persistent memory system** powered by vector databases.\n\nHow it works:\n1. Every document, conversation, and task result is embedded (converted to a vector)\n2. Stored in ChromaDB (local) or Pinecone (cloud)\n3. When you ask a question, your query is embedded and matched against stored vectors\n4. The most semantically similar content is retrieved and passed to the LLM as context\n\nThis means agents remember:\n• Previous conversations and decisions\n• Documents you've uploaded\n• Task history and outcomes\n• Your preferences and writing style\n\nMemory is scoped per workspace and per user — your data stays private. Want to know more about how the RAG pipeline is structured?";
  }

  // How does this work / explain
  if (/how (does|do|this|it) work|explain|architecture|tech stack|built with/.test(q)) {
    return "Here's how NexPilot AI is architected:\n\n**Frontend**\n• Next.js 16 + TypeScript — fast, server-rendered UI\n• Real-time streaming responses via SSE (Server-Sent Events)\n• Tailwind CSS for styling\n\n**Backend**\n• FastAPI (Python) — high-performance async API\n• LangChain — LLM orchestration and chain management\n• CrewAI — multi-agent role assignment and collaboration\n• JWT authentication with secure cookie sessions\n\n**AI Layer**\n• OpenAI GPT-4o / Google Gemini 1.5 Pro — primary LLMs\n• LangChain agents with tool use (web search, code execution, file reading)\n• Streaming via OpenAI's streaming API\n\n**Memory & Storage**\n• PostgreSQL — user data, task history, agent logs\n• Redis — session cache, real-time pub/sub for agent events\n• ChromaDB / Pinecone — vector embeddings for RAG\n\n**Agent Pipeline**\nUser input → Intent classifier → Task router → Agent(s) → Result aggregator → Streamed response\n\nWant me to go deeper on any specific layer?";
  }

  // Pricing / cost / free
  if (/pric|cost|free|paid|plan|subscription|tier/.test(q)) {
    return "NexPilot AI is currently in **free beta**.\n\nPlanned tiers:\n\n**Free**\n• 5 AI agents\n• 100 tasks/month\n• 1GB document storage\n• Community support\n\n**Pro — $29/month**\n• All 6 agents + custom agents\n• Unlimited tasks\n• 10GB storage\n• Priority response times\n• API access\n\n**Enterprise — Custom pricing**\n• Dedicated infrastructure\n• Custom agent training\n• SSO + RBAC\n• SLA guarantees\n• White-label option\n\nDuring beta, you get full Pro access for free. No credit card required.";
  }

  // Thanks / thank you
  if (/thank|thanks|great|awesome|perfect|nice|good job|well done/.test(q)) {
    return "Glad I could help! That's what I'm here for.\n\nIf you want to keep going, here are some things we could do next:\n• Schedule your tasks for the week\n• Summarize a document\n• Generate a performance report\n• Research a topic\n\nJust say the word.";
  }

  // Default — intelligent fallback based on the actual input
  const words = input.trim().split(" ").slice(0, 6).join(" ");
  return `I received your message: "${words}${input.split(" ").length > 6 ? "..." : ""}"\n\nTo give you the most accurate response, I'd route this through the appropriate agent in the pipeline. Here's what I'd do:\n\n1. **Classify intent** — determine if this is a document, email, scheduling, research, or workflow task\n2. **Select agent** — route to the best-fit agent (DocBot, MailBot, SchedulerBot, etc.)\n3. **Execute with context** — the agent uses your workspace memory and connected tools\n4. **Stream the result** — you see the response in real time as it's generated\n\nIn production, this connects to the FastAPI backend with your OpenAI/Gemini API key. Add your API key in the **Settings** tab to enable live AI responses.\n\nCan you be more specific about what you need? I'll do my best to help.`;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "chat" | "agents" | "settings">("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem("nexpilot_messages");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) return parsed;
      }
    } catch {}
    return [{
      id: "welcome",
      role: "assistant" as const,
      content: "Hello! I'm your NexPilot AI assistant. I can help you manage your agents, summarize documents, draft emails, generate reports, and much more. What would you like to do today?",
      timestamp: new Date(),
      model: "Gemini 2.5 Flash",
    }];
  });
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleLogout = () => {
    Cookies.remove("token");
    router.push("/login");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const sendMessage = async (content?: string) => {
    const text = content || input.trim();
    if (!text || isStreaming) return;
    setInput("");

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    setMessages(prev => {
      const updated = [...prev, userMsg];
      localStorage.setItem("nexpilot_messages", JSON.stringify(updated.slice(-50)));
      return updated;
    });
    setIsStreaming(true);

    const assistantId = (Date.now() + 1).toString();
    const assistantMsg: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
      model: "Gemini 2.5 Flash",
    };
    setMessages(prev => [...prev, assistantMsg]);

    // Try real backend first, fall back to local engine
    try {
      const apiModel = "gemini";

      const historyPayload = messages.slice(-10).map(m => ({
        role: m.role, content: m.content,
      }));

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, model: apiModel, history: historyPayload }),
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok || !response.body) throw new Error("Backend unavailable");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const raw = decoder.decode(value, { stream: true });
        // Parse SSE lines: "data: <text>\n\n"
        const lines = raw.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const chunk = line.slice(6).replace(/\\n/g, "\n");
            accumulated += chunk;
            setMessages(prev => prev.map(m =>
              m.id === assistantId ? { ...m, content: accumulated } : m
            ));
          }
        }
      }
      setIsStreaming(false);
      // Persist full conversation
      setMessages(prev => {
        localStorage.setItem("nexpilot_messages", JSON.stringify(prev.slice(-50)));
        return prev;
      });

    } catch {
      // Backend not running — use local smart engine with simulated streaming
      const fullText = generateResponse(text);
      let i = 0;
      const interval = setInterval(() => {
        if (i < fullText.length) {
          setMessages(prev => prev.map(m =>
            m.id === assistantId ? { ...m, content: fullText.slice(0, i + 4) } : m
          ));
          i += 4;
        } else {
          setMessages(prev => prev.map(m => {
            if (m.id === assistantId) {
              const updated = { ...m, content: fullText };
              // Persist after fallback completes
              setTimeout(() => {
                setMessages(all => {
                  localStorage.setItem("nexpilot_messages", JSON.stringify(all.slice(-50)));
                  return all;
                });
              }, 0);
              return updated;
            }
            return m;
          }));
          clearInterval(interval);
          setIsStreaming(false);
        }
      }, 16);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "chat", label: "AI Chat", icon: MessageSquare },
    { id: "agents", label: "Agents", icon: Bot },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--bg-primary)", overflow: "hidden" }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 240 : 0, minWidth: sidebarOpen ? 240 : 0,
        background: "var(--bg-secondary)", borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column", transition: "all 0.25s ease",
        overflow: "hidden",
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <NexLogo size={36} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, whiteSpace: "nowrap" }}>NexPilot AI</div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)", whiteSpace: "nowrap" }}>Workspace</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 12px", flex: 1 }}>
          {navItems.map(item => (
            <div
              key={item.id}
              className={`sidebar-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id as any)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px", marginBottom: 4, color: "var(--text-secondary)",
                fontSize: 14, fontWeight: 500, whiteSpace: "nowrap",
              }}
            >
              <item.icon size={18} />
              {item.label}
              {item.id === "chat" && (
                <span style={{
                  marginLeft: "auto", background: "rgba(99,102,241,0.2)",
                  color: "#818cf8", fontSize: 10, padding: "2px 7px", borderRadius: 100,
                }}>AI</span>
              )}
            </div>
          ))}
        </nav>

        {/* Agent status */}
        <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
          <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Live Agents
          </div>
          {AGENTS.slice(0, 4).map(a => (
            <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{
                width: 6, height: 6, borderRadius: "50%",
                background: a.status === "active" ? "#22c55e" : a.status === "busy" ? "#f59e0b" : "#6b7280",
                boxShadow: a.status === "active" ? "0 0 6px #22c55e" : "none",
                animation: a.status === "active" ? "agent-pulse 2s ease-in-out infinite" : "none",
                flexShrink: 0,
              }} />
              <span style={{ fontSize: 12, color: "var(--text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {a.name}
              </span>
            </div>
          ))}
        </div>

        {/* Logout */}
        <div style={{ padding: "12px 12px", borderTop: "1px solid var(--border)" }}>
          <div
            className="sidebar-item"
            onClick={handleLogout}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", color: "#ef4444", fontSize: 14, fontWeight: 500,
            }}
          >
            <LogOut size={18} />
            <span style={{ whiteSpace: "nowrap" }}>Log Out</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <header className="scan-container" style={{
          padding: "0 24px", height: 60, display: "flex", alignItems: "center",
          justifyContent: "space-between", borderBottom: "1px solid var(--border)",
          background: "var(--bg-secondary)", flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", display: "flex" }}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 style={{ fontSize: 17, fontWeight: 600 }}>
              {activeTab === "overview" && "Overview"}
              {activeTab === "chat" && "AI Chat"}
              {activeTab === "agents" && "Agents"}
              {activeTab === "settings" && "Settings"}
            </h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 6,
              background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)",
              borderRadius: 100, padding: "4px 12px", fontSize: 12, color: "#22c55e",
            }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e" }} />
              4 agents active
            </div>
            <div style={{
              width: 34, height: 34, borderRadius: "50%",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700, cursor: "pointer",
            }}>U</div>
          </div>
        </header>

        {/* Content */}
        <div style={{ flex: 1, overflow: "auto" }}>
          {activeTab === "overview" && <OverviewTab setActiveTab={setActiveTab} />}
          {activeTab === "chat" && (
            <ChatTab
              messages={messages}
              input={input}
              setInput={setInput}
              isStreaming={isStreaming}
              sendMessage={sendMessage}
              handleKeyDown={handleKeyDown}
              copyToClipboard={copyToClipboard}
              messagesEndRef={messagesEndRef}
              textareaRef={textareaRef}
            />
          )}
          {activeTab === "agents" && <AgentsTab />}
          {activeTab === "settings" && <SettingsTab />}
        </div>
      </main>
    </div>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────
interface ScheduledTask {
  id: string;
  title: string;
  agent: string;
  time: string;
  priority: "high" | "medium" | "low";
  done: boolean;
}

const PRIORITY_COLOR = { high: "#ef4444", medium: "#f59e0b", low: "#22c55e" };
const AGENT_OPTIONS = ["DocBot", "MailBot", "ReportBot", "SchedulerBot", "ResearchBot", "WorkflowBot"];

function OverviewTab({ setActiveTab }: { setActiveTab: (t: any) => void }) {
  const { getStats, getActivity } = useUserData();
  const [liveStats, setLiveStats] = useState(getStats());
  const [liveActivity, setLiveActivity] = useState(getActivity());

  // Refresh stats every 2 seconds so they update as user adds tasks / chats
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveStats(getStats());
      setLiveActivity(getActivity());
    }, 2000);
    return () => clearInterval(interval);
  }, []);
  const DEFAULT_TASKS: ScheduledTask[] = [
    { id: "1", title: "Summarize Q4 financial report", agent: "DocBot", time: "09:00", priority: "high", done: false },
    { id: "2", title: "Reply to pending support emails", agent: "MailBot", time: "10:30", priority: "medium", done: false },
    { id: "3", title: "Generate weekly analytics report", agent: "ReportBot", time: "14:00", priority: "high", done: false },
    { id: "4", title: "Research competitor pricing", agent: "ResearchBot", time: "15:30", priority: "low", done: true },
  ];

  const [tasks, setTasks] = useState<ScheduledTask[]>(() => {
    try {
      const saved = localStorage.getItem("nexpilot_tasks");
      return saved ? JSON.parse(saved) : DEFAULT_TASKS;
    } catch { return DEFAULT_TASKS; }
  });
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", agent: "DocBot", time: "", priority: "medium" as "high" | "medium" | "low" });

  // Persist every change to localStorage
  const saveTasks = (updated: ScheduledTask[]) => {
    setTasks(updated);
    localStorage.setItem("nexpilot_tasks", JSON.stringify(updated));
  };

  const addTask = () => {
    if (!newTask.title.trim() || !newTask.time) return;
    saveTasks([...tasks, { ...newTask, id: Date.now().toString(), done: false }]);
    setNewTask({ title: "", agent: "DocBot", time: "", priority: "medium" });
    setShowForm(false);
  };

  const toggleTask = (id: string) => saveTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id: string) => saveTasks(tasks.filter(t => t.id !== id));

  const pending = tasks.filter(t => !t.done);
  const done = tasks.filter(t => t.done);

  return (
    <div style={{ padding: 28 }}>
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 28 }}>
        {STATS_CONFIG.map((s, i) => (
          <div key={s.label} className="stat-card stagger-item" style={{ padding: 22, animationDelay: `${i * 0.07}s` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${s.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <s.icon size={20} color={s.color} />
              </div>
              <span style={{ fontSize: 11, color: s.color, background: `${s.color}15`, padding: "3px 8px", borderRadius: 100 }}>{s.change}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>{liveStats[s.key as keyof typeof liveStats]}</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        {/* Recent Activity */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Recent Activity</h3>
            <TrendingUp size={16} color="var(--text-secondary)" />
          </div>
          {liveActivity.length === 0 ? (
            <div style={{ textAlign: "center", padding: "24px 0", color: "var(--text-secondary)", fontSize: 13 }}>
              No activity yet. Add tasks or start a chat to see your activity here.
            </div>
          ) : liveActivity.map((t, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 0", borderBottom: i < liveActivity.length - 1 ? "1px solid var(--border)" : "none",
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
                background: t.status === "done" ? "#22c55e" : "#f59e0b",
                boxShadow: t.status === "busy" ? "0 0 6px #f59e0b" : "none",
                animation: t.status === "busy" ? "agent-pulse 2s ease-in-out infinite" : "none",
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.task}</div>
                <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{t.agent}</div>
              </div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)", flexShrink: 0 }}>{t.time}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 22 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 18 }}>Quick Actions</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { label: "Start AI Chat", desc: "Chat with your agents", icon: MessageSquare, color: "#6366f1", tab: "chat" },
              { label: "View All Agents", desc: "Manage your AI agents", icon: Bot, color: "#22c55e", tab: "agents" },
              { label: "Generate Report", desc: "Create analytics report", icon: BarChart3, color: "#f59e0b", tab: "chat" },
              { label: "Schedule Tasks", desc: "Add tasks below", icon: Calendar, color: "#06b6d4", tab: null },
            ].map(action => (
              <button key={action.label}
                onClick={() => action.tab ? setActiveTab(action.tab) : setShowForm(true)}
                style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 10,
                  background: "var(--bg-secondary)", border: "1px solid var(--border)",
                  cursor: "pointer", textAlign: "left", transition: "all 0.15s", color: "var(--text-primary)",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = action.color; e.currentTarget.style.background = "var(--bg-hover)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "var(--bg-secondary)"; }}
              >
                <div style={{ width: 34, height: 34, borderRadius: 8, background: `${action.color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <action.icon size={17} color={action.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{action.label}</div>
                  <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{action.desc}</div>
                </div>
                <ChevronRight size={14} color="var(--text-secondary)" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Task Scheduler ── */}
      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>Task Scheduler</h3>
            <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              {pending.length} pending · {done.length} completed today
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="glow-btn"
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 16px", borderRadius: 9, border: "none",
              color: "white", cursor: "pointer", fontSize: 13, fontWeight: 600,
            }}
          >
            <Plus size={15} /> New Task
          </button>
        </div>

        {/* Add task form */}
        {showForm && (
          <div className="animate-fade-in" style={{
            background: "var(--bg-secondary)", border: "1px solid rgba(99,102,241,0.3)",
            borderRadius: 12, padding: 18, marginBottom: 18,
          }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: 10, alignItems: "end" }}>
              <div>
                <label style={{ fontSize: 11, color: "var(--text-secondary)", display: "block", marginBottom: 5 }}>Task description</label>
                <input
                  className="input-field"
                  placeholder="e.g. Summarize the Q1 report..."
                  value={newTask.title}
                  onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                  onKeyDown={e => e.key === "Enter" && addTask()}
                  style={{ fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "var(--text-secondary)", display: "block", marginBottom: 5 }}>Agent</label>
                <select
                  className="input-field"
                  value={newTask.agent}
                  onChange={e => setNewTask({ ...newTask, agent: e.target.value })}
                  style={{ fontSize: 13, cursor: "pointer" }}
                >
                  {AGENT_OPTIONS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "var(--text-secondary)", display: "block", marginBottom: 5 }}>Time</label>
                <input
                  type="time" className="input-field"
                  value={newTask.time}
                  onChange={e => setNewTask({ ...newTask, time: e.target.value })}
                  style={{ fontSize: 13, width: 120 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "var(--text-secondary)", display: "block", marginBottom: 5 }}>Priority</label>
                <select
                  className="input-field"
                  value={newTask.priority}
                  onChange={e => setNewTask({ ...newTask, priority: e.target.value as any })}
                  style={{ fontSize: 13, cursor: "pointer" }}
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={addTask} className="glow-btn" style={{
                padding: "8px 18px", borderRadius: 8, border: "none",
                color: "white", cursor: "pointer", fontSize: 13, fontWeight: 600,
              }}>Schedule Task</button>
              <button onClick={() => setShowForm(false)} style={{
                padding: "8px 14px", borderRadius: 8, border: "1px solid var(--border)",
                background: "transparent", color: "var(--text-secondary)", cursor: "pointer", fontSize: 13,
              }}>Cancel</button>
            </div>
          </div>
        )}

        {/* Pending tasks */}
        {pending.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>
              Pending
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {pending.map(task => (
                <div key={task.id} className="animate-fade-in" style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 14px", borderRadius: 10,
                  background: "var(--bg-secondary)", border: "1px solid var(--border)",
                  transition: "all 0.15s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = PRIORITY_COLOR[task.priority])}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}
                >
                  <button onClick={() => toggleTask(task.id)} style={{
                    width: 18, height: 18, borderRadius: 5, border: "2px solid var(--border)",
                    background: "transparent", cursor: "pointer", flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.15s",
                  }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = "#22c55e")}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{task.title}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                        <Bot size={10} /> {task.agent}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                        <Clock size={10} /> {task.time}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{
                      fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 100,
                      background: `${PRIORITY_COLOR[task.priority]}15`,
                      color: PRIORITY_COLOR[task.priority],
                      border: `1px solid ${PRIORITY_COLOR[task.priority]}30`,
                      display: "flex", alignItems: "center", gap: 4,
                    }}>
                      <Flag size={9} /> {task.priority}
                    </span>
                    <button onClick={() => deleteTask(task.id)} style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "var(--text-secondary)", display: "flex", padding: 4, borderRadius: 6,
                      transition: "color 0.15s",
                    }}
                      onMouseEnter={e => (e.currentTarget.style.color = "#ef4444")}
                      onMouseLeave={e => (e.currentTarget.style.color = "var(--text-secondary)")}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completed tasks */}
        {done.length > 0 && (
          <div>
            <div style={{ fontSize: 11, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>
              Completed
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {done.map(task => (
                <div key={task.id} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 14px", borderRadius: 10,
                  background: "rgba(34,197,94,0.04)", border: "1px solid rgba(34,197,94,0.15)",
                  opacity: 0.7,
                }}>
                  <button onClick={() => toggleTask(task.id)} style={{
                    width: 18, height: 18, borderRadius: 5, border: "2px solid #22c55e",
                    background: "#22c55e", cursor: "pointer", flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <CheckCircle size={11} color="white" />
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, textDecoration: "line-through", color: "var(--text-secondary)" }}>{task.title}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Bot size={10} /> {task.agent}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Clock size={10} /> {task.time}</span>
                    </div>
                  </div>
                  <button onClick={() => deleteTask(task.id)} style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: "var(--text-secondary)", display: "flex", padding: 4,
                  }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tasks.length === 0 && (
          <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-secondary)" }}>
            <Calendar size={32} style={{ margin: "0 auto 12px", opacity: 0.4 }} />
            <p style={{ fontSize: 14 }}>No tasks scheduled yet.</p>
            <p style={{ fontSize: 12, marginTop: 4 }}>Click "New Task" to schedule your first agent task.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Markdown renderer (no external deps) ────────────────────────────────────
function MarkdownContent({ content, isStreaming }: { content: string; isStreaming: boolean }) {
  if (!content && isStreaming) {
    return (
      <span style={{ display: "inline-flex", gap: 4, alignItems: "center", padding: "2px 0" }}>
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </span>
    );
  }

  // Split into blocks by double newline
  const blocks = content.split(/\n\n+/);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {blocks.map((block, bi) => {
        // Code block
        if (block.startsWith("```")) {
          const code = block.replace(/^```[a-z]*\n?/, "").replace(/```$/, "");
          return (
            <pre key={bi} style={{
              background: "rgba(0,0,0,0.4)", border: "1px solid var(--border)",
              borderRadius: 8, padding: "12px 14px", fontSize: 12,
              fontFamily: "monospace", overflowX: "auto", lineHeight: 1.6,
              color: "#a5f3fc", margin: 0,
            }}>
              {code}
            </pre>
          );
        }

        // Bullet list block
        if (block.split("\n").every(l => l.startsWith("•") || l.startsWith("-") || l.startsWith("*") || l.trim() === "")) {
          const items = block.split("\n").filter(l => l.trim());
          return (
            <ul key={bi} style={{ paddingLeft: 0, margin: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 5 }}>
              {items.map((item, ii) => (
                <li key={ii} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <span style={{ color: "#6366f1", marginTop: 2, flexShrink: 0 }}>•</span>
                  <span>{renderInline(item.replace(/^[•\-*]\s*/, ""))}</span>
                </li>
              ))}
            </ul>
          );
        }

        // Numbered list
        if (/^\d+\./.test(block.split("\n")[0])) {
          const items = block.split("\n").filter(l => l.trim());
          return (
            <ol key={bi} style={{ paddingLeft: 0, margin: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 5 }}>
              {items.map((item, ii) => {
                const match = item.match(/^(\d+)\.\s*(.*)/);
                if (!match) return null;
                return (
                  <li key={ii} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <span style={{
                      color: "#6366f1", fontWeight: 700, fontSize: 12,
                      minWidth: 20, marginTop: 1, flexShrink: 0,
                    }}>{match[1]}.</span>
                    <span>{renderInline(match[2])}</span>
                  </li>
                );
              })}
            </ol>
          );
        }

        // Mixed block with inline newlines — render line by line
        const lines = block.split("\n");
        return (
          <div key={bi} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {lines.map((line, li) => {
              if (!line.trim()) return <br key={li} />;
              return <p key={li} style={{ margin: 0, lineHeight: 1.7 }}>{renderInline(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

function renderInline(text: string): React.ReactNode {
  // Handle **bold**, `code`, and plain text
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} style={{ color: "var(--text-primary)", fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} style={{
          background: "rgba(99,102,241,0.15)", color: "#a5f3fc",
          padding: "1px 6px", borderRadius: 4, fontSize: 12, fontFamily: "monospace",
        }}>{part.slice(1, -1)}</code>
      );
    }
    return part;
  });
}

// ─── Chat Tab ─────────────────────────────────────────────────────────────────
function ChatTab({
  messages, input, setInput, isStreaming,
  sendMessage, handleKeyDown, copyToClipboard, messagesEndRef, textareaRef,
}: {
  messages: Message[];
  input: string;
  setInput: (v: string) => void;
  isStreaming: boolean;
  sendMessage: (content?: string) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  copyToClipboard: (text: string) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/`, { signal: AbortSignal.timeout(2000) })
      .then(r => r.ok ? setBackendStatus("online") : setBackendStatus("offline"))
      .catch(() => setBackendStatus("offline"));
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Model selector */}
      <div style={{
        padding: "12px 24px", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 12, background: "var(--bg-secondary)",
        flexWrap: "wrap",
      }}>
        <Sparkles size={15} color="#6366f1" />
        <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Model:</span>
        <div style={{
          padding: "4px 14px", borderRadius: 100, fontSize: 12,
          border: "1px solid #6366f1",
          background: "rgba(99,102,241,0.15)",
          color: "#818cf8", fontWeight: 500,
        }}>
          gemini-2.5-flash
        </div>
        {/* Backend status pill */}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6,
          padding: "3px 10px", borderRadius: 100, fontSize: 11,
          background: backendStatus === "online" ? "rgba(34,197,94,0.1)" : backendStatus === "offline" ? "rgba(239,68,68,0.1)" : "rgba(99,102,241,0.1)",
          border: `1px solid ${backendStatus === "online" ? "rgba(34,197,94,0.25)" : backendStatus === "offline" ? "rgba(239,68,68,0.25)" : "rgba(99,102,241,0.25)"}`,
          color: backendStatus === "online" ? "#22c55e" : backendStatus === "offline" ? "#ef4444" : "#818cf8",
        }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%",
            background: backendStatus === "online" ? "#22c55e" : backendStatus === "offline" ? "#ef4444" : "#818cf8",
            animation: backendStatus === "online" ? "agent-pulse 2s ease-in-out infinite" : "none",
          }} />
          {backendStatus === "online" ? "Backend live — Real AI" : backendStatus === "offline" ? "Backend offline — Smart fallback" : "Connecting..."}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflow: "auto", padding: "24px" }}>
        {messages.length === 1 && (
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, textAlign: "center" }}>
              What can I help you with?
            </h2>
            <p style={{ color: "var(--text-secondary)", textAlign: "center", marginBottom: 24, fontSize: 14 }}>
              Ask me anything — I&apos;ll coordinate your AI agents to get it done.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10, maxWidth: 700, margin: "0 auto" }}>
              {SUGGESTED_PROMPTS.map(p => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  style={{
                    padding: "12px 16px", borderRadius: 10, textAlign: "left",
                    background: "var(--bg-card)", border: "1px solid var(--border)",
                    color: "var(--text-secondary)", cursor: "pointer", fontSize: 13,
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.color = "var(--text-primary)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
          {messages.map(msg => (
            <div key={msg.id} className="chat-message" style={{
              display: "flex", gap: 12,
              flexDirection: msg.role === "user" ? "row-reverse" : "row",
              alignItems: "flex-start",
            }}>
              {/* Avatar */}
              <div style={{
                width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                background: msg.role === "assistant"
                  ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                  : "linear-gradient(135deg, #374151, #4b5563)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {msg.role === "assistant" ? <Bot size={18} color="white" /> : <span style={{ fontSize: 13, fontWeight: 700 }}>U</span>}
              </div>

              {/* Bubble */}
              <div style={{ maxWidth: "75%", minWidth: 0 }}>
                {msg.role === "assistant" && (
                  <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 5, display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontWeight: 600, color: "#818cf8" }}>NexPilot AI</span>
                    {msg.model && <span style={{ background: "rgba(99,102,241,0.1)", padding: "1px 6px", borderRadius: 100 }}>{msg.model}</span>}
                  </div>
                )}
                <div style={{
                  padding: "12px 16px", borderRadius: msg.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
                  background: msg.role === "user" ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "var(--bg-card)",
                  border: msg.role === "assistant" ? "1px solid var(--border)" : "none",
                  fontSize: 14, lineHeight: 1.7, wordBreak: "break-word",
                }}>
                  {msg.role === "assistant" ? (
                    <MarkdownContent content={msg.content} isStreaming={isStreaming && msg.content === ""} />
                  ) : (
                    <span style={{ whiteSpace: "pre-wrap" }}>{msg.content}</span>
                  )}
                </div>
                {msg.role === "assistant" && msg.content && (
                  <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                    {[
                      { icon: Copy, action: () => copyToClipboard(msg.content), title: "Copy" },
                      { icon: ThumbsUp, action: () => {}, title: "Good response" },
                      { icon: ThumbsDown, action: () => {}, title: "Bad response" },
                      { icon: RotateCcw, action: () => {}, title: "Regenerate" },
                    ].map(({ icon: Icon, action, title }) => (
                      <button key={title} onClick={action} title={title} style={{
                        background: "none", border: "none", cursor: "pointer",
                        color: "var(--text-secondary)", padding: "4px", borderRadius: 6,
                        display: "flex", transition: "color 0.15s",
                      }}
                        onMouseEnter={e => (e.currentTarget.style.color = "var(--text-primary)")}
                        onMouseLeave={e => (e.currentTarget.style.color = "var(--text-secondary)")}
                      >
                        <Icon size={13} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div className="animated-border">
          <div className="animated-border-inner">
          <div style={{
            display: "flex", gap: 10, alignItems: "flex-end",
            background: "var(--bg-card)",
            borderRadius: 14, padding: "10px 14px",
          }}>
            <button style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", display: "flex", padding: "4px" }}>
              <Paperclip size={18} />
            </button>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message NexPilot AI... (Shift+Enter for new line)"
              rows={1}
              style={{
                flex: 1, background: "none", border: "none", outline: "none",
                color: "var(--text-primary)", fontSize: 14, resize: "none",
                lineHeight: 1.5, maxHeight: 120, overflowY: "auto",
                fontFamily: "inherit",
              }}
            />
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", display: "flex", padding: "4px" }}>
                <Mic size={18} />
              </button>
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isStreaming}
                style={{
                  width: 34, height: 34, borderRadius: 8, border: "none",
                  background: input.trim() && !isStreaming ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "var(--bg-hover)",
                  cursor: input.trim() && !isStreaming ? "pointer" : "not-allowed",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s", flexShrink: 0,
                }}
              >
                <Send size={15} color={input.trim() && !isStreaming ? "white" : "var(--text-secondary)"} />
              </button>
            </div>
          </div>
          </div>
          </div>
          <p style={{ fontSize: 11, color: "var(--text-secondary)", textAlign: "center", marginTop: 8 }}>
            NexPilot AI can make mistakes. Verify important information.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Agents Tab ───────────────────────────────────────────────────────────────
function AgentsTab() {
  const statusColor = { active: "#22c55e", idle: "#6b7280", busy: "#f59e0b" };
  const statusLabel = { active: "Active", idle: "Idle", busy: "Busy" };

  return (
    <div style={{ padding: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>AI Agents</h2>
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>Manage and monitor your autonomous agents</p>
        </div>
        <button className="glow-btn" style={{
          padding: "9px 18px", borderRadius: 10, border: "none",
          color: "white", cursor: "pointer", fontSize: 13, fontWeight: 600,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <Sparkles size={14} /> Deploy Agent
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 18 }}>
        {AGENTS.map((agent, i) => (
          <div key={agent.id} className={`agent-card delay-${i + 1}`} style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: `${agent.color}18`, display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <agent.icon size={22} color={agent.color} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{agent.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{agent.role}</div>
                </div>
              </div>
              <div style={{
                display: "flex", alignItems: "center", gap: 5,
                background: `${statusColor[agent.status]}15`,
                border: `1px solid ${statusColor[agent.status]}30`,
                borderRadius: 100, padding: "4px 10px",
              }}>
                <div style={{
                  width: 6, height: 6, borderRadius: "50%",
                  background: statusColor[agent.status],
                  boxShadow: agent.status === "active" ? `0 0 6px ${statusColor[agent.status]}` : "none",
                }} />
                <span style={{ fontSize: 11, color: statusColor[agent.status], fontWeight: 500 }}>
                  {statusLabel[agent.status]}
                </span>
              </div>
            </div>

            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 16 }}>
              {agent.description}
            </p>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{agent.tasksCompleted}</span> tasks completed
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{
                  padding: "6px 14px", borderRadius: 8, fontSize: 12, cursor: "pointer",
                  background: "var(--bg-secondary)", border: "1px solid var(--border)",
                  color: "var(--text-secondary)", transition: "all 0.15s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = agent.color; e.currentTarget.style.color = "var(--text-primary)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
                >
                  Configure
                </button>
                <button style={{
                  padding: "6px 14px", borderRadius: 8, fontSize: 12, cursor: "pointer",
                  background: `${agent.color}18`, border: `1px solid ${agent.color}30`,
                  color: agent.color, fontWeight: 500,
                }}>
                  {agent.status === "idle" ? "Start" : "View"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Settings Tab ─────────────────────────────────────────────────────────────
function SettingsTab() {
  const [apiKey, setApiKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [streaming, setStreaming] = useState(true);

  return (
    <div style={{ padding: 28, maxWidth: 700 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Settings</h2>
      <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 28 }}>Configure your AI workspace</p>

      {/* API Keys */}
      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 18 }}>API Keys</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>OpenAI API Key</label>
            <input
              type="password" placeholder="sk-..." className="input-field"
              value={apiKey} onChange={e => setApiKey(e.target.value)}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Google Gemini API Key</label>
            <input
              type="password" placeholder="AIza..." className="input-field"
              value={geminiKey} onChange={e => setGeminiKey(e.target.value)}
            />
          </div>
          <button className="glow-btn" style={{
            padding: "10px 20px", borderRadius: 10, border: "none",
            color: "white", cursor: "pointer", fontSize: 13, fontWeight: 600,
            alignSelf: "flex-start",
          }}>
            Save Keys
          </button>
        </div>
      </div>

      {/* Preferences */}
      <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 18 }}>Preferences</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { label: "Enable notifications", desc: "Get notified when agents complete tasks", value: notifications, set: setNotifications },
            { label: "Streaming responses", desc: "Show AI responses as they are generated", value: streaming, set: setStreaming },
          ].map(pref => (
            <div key={pref.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{pref.label}</div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{pref.desc}</div>
              </div>
              <button
                onClick={() => pref.set(!pref.value)}
                style={{
                  width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
                  background: pref.value ? "#6366f1" : "var(--border)",
                  position: "relative", transition: "background 0.2s", flexShrink: 0,
                }}
              >
                <div style={{
                  width: 18, height: 18, borderRadius: "50%", background: "white",
                  position: "absolute", top: 3, transition: "left 0.2s",
                  left: pref.value ? 23 : 3,
                }} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
