"use client";

import Link from "next/link";
import NexLogo from "@/components/NexLogo";
import { Bot, Zap, Brain, Shield, ArrowRight, Sparkles, Network, Database, CheckCircle, FileText, Mail, BarChart3, Calendar, MessageSquare } from "lucide-react";

const features = [
  { icon: Brain, title: "Multi-Agent AI", desc: "Autonomous agents collaborate to complete complex workflows without manual intervention.", color: "#6366f1" },
  { icon: Zap, title: "Real-Time Streaming", desc: "ChatGPT-style streaming responses powered by OpenAI and Gemini APIs.", color: "#f59e0b" },
  { icon: Network, title: "Agent Orchestration", desc: "LangChain & CrewAI pipelines coordinate specialized agents across tasks.", color: "#06b6d4" },
  { icon: Database, title: "RAG Memory", desc: "Vector database memory with Pinecone/ChromaDB for context-aware responses.", color: "#22c55e" },
  { icon: Shield, title: "Secure & Private", desc: "JWT auth, encrypted sessions, and role-based access control.", color: "#8b5cf6" },
  { icon: Sparkles, title: "Smart Automation", desc: "Summarize docs, schedule tasks, answer emails, and generate reports autonomously.", color: "#ef4444" },
];

const agents = [
  { name: "DocBot", role: "Document Summarizer", status: "active", color: "#6366f1" },
  { name: "MailBot", role: "Email Assistant", status: "active", color: "#22c55e" },
  { name: "ReportBot", role: "Report Generator", status: "idle", color: "#f59e0b" },
  { name: "SchedulerBot", role: "Task Scheduler", status: "active", color: "#06b6d4" },
];

const steps = [
  {
    step: "01", title: "Connect your tools",
    desc: "Link your email, calendar, documents, and data sources in one click. NexPilot integrates with everything you already use.",
    icon: Network, color: "#6366f1",
  },
  {
    step: "02", title: "Deploy AI agents",
    desc: "Choose from pre-built agents or create custom ones. Each agent specializes in a task and runs autonomously 24/7.",
    icon: Bot, color: "#8b5cf6",
  },
  {
    step: "03", title: "Chat & orchestrate",
    desc: "Use the AI chat interface to give instructions, ask questions, and watch your agents collaborate in real time.",
    icon: MessageSquare, color: "#06b6d4",
  },
  {
    step: "04", title: "Review & iterate",
    desc: "Monitor agent activity, review outputs, and refine workflows from your dashboard. Full audit trail included.",
    icon: CheckCircle, color: "#22c55e",
  },
];

const useCases = [
  { icon: FileText, title: "Document Intelligence", desc: "Upload any PDF, report, or contract. DocBot summarizes, extracts key data, and answers questions about it instantly.", color: "#6366f1", tag: "RAG Pipeline" },
  { icon: Mail, title: "Email Automation", desc: "MailBot reads your inbox, drafts context-aware replies, categorizes threads, and flags urgent items — all autonomously.", color: "#22c55e", tag: "NLP + LLM" },
  { icon: BarChart3, title: "Report Generation", desc: "Connect your data sources and ReportBot generates weekly analytics, business insights, and executive summaries on schedule.", color: "#f59e0b", tag: "Data Analysis" },
  { icon: Calendar, title: "Task Scheduling", desc: "Describe what needs to happen and when. SchedulerBot creates tasks, sets reminders, and coordinates across your team.", color: "#06b6d4", tag: "Workflow Engine" },
];

const stats = [
  { value: "10x", label: "Faster workflows" },
  { value: "98%", label: "Task accuracy" },
  { value: "24/7", label: "Agent uptime" },
  { value: "6+", label: "Specialized agents" },
];

export default function HomePage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
      {/* Nav */}
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 48px", borderBottom: "1px solid var(--border)",
        background: "rgba(10,10,15,0.9)", backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <NexLogo size={36} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.5px" }}>NexPilot AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <a href="#how-it-works" style={{ fontSize: 14, color: "var(--text-secondary)", textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.color = "var(--text-primary)")}
            onMouseLeave={e => (e.currentTarget.style.color = "var(--text-secondary)")}>
            How it works
          </a>
          <a href="#use-cases" style={{ fontSize: 14, color: "var(--text-secondary)", textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.color = "var(--text-primary)")}
            onMouseLeave={e => (e.currentTarget.style.color = "var(--text-secondary)")}>
            Use cases
          </a>
          <Link href="/login">
            <button style={{
              padding: "9px 22px", borderRadius: 10, border: "1px solid var(--border)",
              background: "transparent", color: "var(--text-primary)", cursor: "pointer",
              fontSize: 14, fontWeight: 500, transition: "all 0.2s",
            }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = "#6366f1")}
              onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}
            >Log In</button>
          </Link>
          <Link href="/signup">
            <button className="glow-btn" style={{
              padding: "9px 22px", borderRadius: 10, border: "none",
              color: "white", cursor: "pointer", fontSize: 14, fontWeight: 600,
            }}>Get Started</button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "100px 24px 80px", position: "relative", overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)",
          width: 700, height: 700, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)",
          borderRadius: 100, padding: "6px 16px", marginBottom: 28, fontSize: 13, color: "#818cf8",
        }}>
          <Sparkles size={13} />
          Multi-Agent AI Platform — Powered by GPT-4 & Gemini
        </div>
        <h1 style={{ fontSize: "clamp(42px, 7vw, 80px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 24, letterSpacing: "-2px" }}>
          An Autonomous<br />
          <span className="gradient-text">AI Workspace</span>
        </h1>
        <p style={{ fontSize: 18, color: "var(--text-secondary)", maxWidth: 560, margin: "0 auto 44px", lineHeight: 1.7 }}>
          Deploy AI agents that collaborate, remember context, and execute complex workflows — all from one intelligent dashboard.
        </p>
        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/signup">
            <button className="glow-btn" style={{
              padding: "14px 32px", borderRadius: 12, border: "none",
              color: "white", cursor: "pointer", fontSize: 16, fontWeight: 600,
              display: "flex", alignItems: "center", gap: 8,
            }}>
              Start for Free <ArrowRight size={18} />
            </button>
          </Link>
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 60, flexWrap: "wrap" }}>
          {agents.map(a => (
            <div key={a.name} className="agent-pill stagger-item">
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${a.color}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Bot size={16} color={a.color} />
              </div>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{a.name}</div>
                <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{a.role}</div>
              </div>
              <div style={{
                width: 7, height: 7, borderRadius: "50%",
                background: a.status === "active" ? "#22c55e" : "#f59e0b",
                boxShadow: `0 0 8px ${a.status === "active" ? "#22c55e" : "#f59e0b"}`,
                animation: "agent-pulse 2s ease-in-out infinite",
              }} />
            </div>
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <section style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
          {stats.map((s, i) => (
            <div key={s.label} style={{
              padding: "32px 24px", textAlign: "center",
              borderRight: i < 3 ? "1px solid var(--border)" : "none",
            }}>
              <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-1px" }} className="gradient-text">{s.value}</div>
              <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "100px 48px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: 100, padding: "5px 14px", marginBottom: 16, fontSize: 12, color: "#818cf8",
          }}>
            <Zap size={12} /> Platform capabilities
          </div>
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 12, letterSpacing: "-1px" }}>
            Everything you need to build with AI
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 16 }}>
            Enterprise-grade AI infrastructure, developer-friendly experience.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
          {features.map(f => (
            <div key={f.title} className="feature-card stagger-item" style={{ padding: 28 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: `${f.color}18`, display: "flex", alignItems: "center",
                justifyContent: "center", marginBottom: 16,
              }}>
                <f.icon size={22} color={f.color} />
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" style={{ padding: "100px 48px", background: "var(--bg-secondary)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.2)",
              borderRadius: 100, padding: "5px 14px", marginBottom: 16, fontSize: 12, color: "#06b6d4",
            }}>
              <Network size={12} /> How it works
            </div>
            <h2 style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-1px", marginBottom: 12 }}>
              From setup to automation in minutes
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 16, maxWidth: 500, margin: "0 auto" }}>
              No complex configuration. Just connect, deploy, and let your agents handle the rest.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24, position: "relative" }}>
            {/* Connector line */}
            <div style={{
              position: "absolute", top: 36, left: "12.5%", right: "12.5%", height: 1,
              background: "linear-gradient(90deg, transparent, var(--border), var(--border), transparent)",
              display: "none",
            }} />
            {steps.map((s, i) => (
              <div key={s.step} className="stagger-item" style={{
                background: "var(--bg-card)", border: "1px solid var(--border)",
                borderRadius: 16, padding: 28, position: "relative",
                transition: "all 0.25s ease",
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = s.color; (e.currentTarget as HTMLDivElement).style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: `${s.color}18`, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <s.icon size={22} color={s.color} />
                  </div>
                  <span style={{
                    fontSize: 28, fontWeight: 800, color: `${s.color}30`, letterSpacing: "-1px",
                  }}>{s.step}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>{s.title}</h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.65 }}>{s.desc}</p>
                {i < steps.length - 1 && (
                  <div style={{
                    position: "absolute", right: -13, top: "50%", transform: "translateY(-50%)",
                    width: 26, height: 26, borderRadius: "50%",
                    background: "var(--bg-secondary)", border: "1px solid var(--border)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    zIndex: 1,
                  }}>
                    <ArrowRight size={12} color="var(--text-secondary)" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section id="use-cases" style={{ padding: "100px 48px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)",
            borderRadius: 100, padding: "5px 14px", marginBottom: 16, fontSize: 12, color: "#a78bfa",
          }}>
            <Sparkles size={12} /> Real-world use cases
          </div>
          <h2 style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-1px", marginBottom: 12 }}>
            What your agents can do
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 16 }}>
            Practical automation for real business workflows.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          {useCases.map(u => (
            <div key={u.title} className="agent-card stagger-item" style={{ padding: 28 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: `${u.color}18`, display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <u.icon size={22} color={u.color} />
                </div>
                <span style={{
                  fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 100,
                  background: `${u.color}15`, color: u.color, border: `1px solid ${u.color}30`,
                }}>{u.tag}</span>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>{u.title}</h3>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.65 }}>{u.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ textAlign: "center", padding: "80px 24px 100px", background: "var(--bg-secondary)", borderTop: "1px solid var(--border)" }}>
        <div style={{
          maxWidth: 620, margin: "0 auto",
          background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.08))",
          border: "1px solid rgba(99,102,241,0.25)", borderRadius: 24, padding: "60px 40px",
          position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: -60, right: -60, width: 200, height: 200, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
            pointerEvents: "none",
          }} />
          <h2 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16, letterSpacing: "-1px" }}>
            Ready to automate everything?
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: 32, fontSize: 16, lineHeight: 1.6 }}>
            Join thousands of teams using NexPilot to ship faster with AI agents.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/signup">
              <button className="glow-btn" style={{
                padding: "14px 36px", borderRadius: 12, border: "none",
                color: "white", cursor: "pointer", fontSize: 16, fontWeight: 600,
                display: "flex", alignItems: "center", gap: 8,
              }}>
                Create Free Account <ArrowRight size={16} />
              </button>
            </Link>
            <Link href="/login">
              <button style={{
                padding: "14px 28px", borderRadius: 12,
                border: "1px solid var(--border)", background: "transparent",
                color: "var(--text-secondary)", cursor: "pointer", fontSize: 15,
                transition: "all 0.2s",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.color = "var(--text-primary)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
              >
                Sign in instead
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: "1px solid var(--border)", padding: "28px 48px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        color: "var(--text-secondary)", fontSize: 13, flexWrap: "wrap", gap: 12,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <NexLogo size={18} />
          <span>NexPilot AI © 2026</span>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {["Privacy", "Terms", "Docs", "Status"].map(l => (
            <a key={l} href="#" style={{ color: "var(--text-secondary)", textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "var(--text-primary)")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--text-secondary)")}>
              {l}
            </a>
          ))}
        </div>
        <span>Built with LangChain · CrewAI · FastAPI · Next.js</span>
      </footer>
    </div>
  );
}
