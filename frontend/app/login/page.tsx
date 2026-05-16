"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bot, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";

import NexLogo from "@/components/NexLogo";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);

    await new Promise(r => setTimeout(r, 1000));

    // Mock auth — check localStorage (replace with real API when backend is ready)
    const users = JSON.parse(localStorage.getItem("nexpilot_users") || "[]");
    const user = users.find((u: any) => u.email === formData.email && u.password === formData.password);

    if (!user) {
      // Also allow a demo account
      if (formData.email === "demo@nexpilot.ai" && formData.password === "demo123") {
        Cookies.set("token", "demo-token", { expires: 7 });
        localStorage.setItem("nexpilot_user", JSON.stringify({ name: "Demo User", email: "demo@nexpilot.ai" }));
        toast.success("Welcome to NexPilot AI!");
        setLoading(false);
        router.push("/dashboard");
        return;
      }
      toast.error("Invalid email or password");
      setLoading(false);
      return;
    }

    Cookies.set("token", `mock-token-${Date.now()}`, { expires: 7 });
    localStorage.setItem("nexpilot_user", JSON.stringify({ name: user.name, email: user.email }));
    toast.success(`Welcome back, ${user.name}!`);
    setLoading(false);
    router.push("/dashboard");
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg-primary)", padding: 24, position: "relative", overflow: "hidden",
    }}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <div style={{ width: "100%", maxWidth: 420, position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }} className="animate-fade-in">
          <Link href="/">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", color: "var(--text-primary)" }}>
              <div className="logo-icon" style={{
                width: 44, height: 44, borderRadius: 12,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <NexLogo size={44} />
              </div>
              <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.5px" }}>NexPilot AI</span>
            </div>
          </Link>
          <p style={{ color: "var(--text-secondary)", marginTop: 12, fontSize: 14 }}>
            Sign in to your workspace
          </p>
        </div>

        <div className="auth-card animate-slide-up" style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: 20, padding: 36,
        }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6, letterSpacing: "-0.5px" }}>
            Welcome back
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 28 }}>
            Demo: <span style={{ color: "#818cf8" }}>demo@nexpilot.ai</span> / <span style={{ color: "#818cf8" }}>demo123</span>
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Email address</label>
              <div style={{ position: "relative" }}>
                <Mail size={16} color="var(--text-secondary)" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                <input
                  type="email" placeholder="you@example.com" className="input-field" style={{ paddingLeft: 42 }}
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={16} color="var(--text-secondary)" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                <input
                  type={showPass ? "text" : "password"} placeholder="••••••••" className="input-field"
                  style={{ paddingLeft: 42, paddingRight: 42 }}
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                />
                <button onClick={() => setShowPass(!showPass)} style={{
                  position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", display: "flex",
                }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="glow-btn"
              style={{
                width: "100%", padding: "13px", borderRadius: 10, border: "none",
                color: "white", cursor: loading ? "not-allowed" : "pointer",
                fontSize: 15, fontWeight: 600, marginTop: 4,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                opacity: loading ? 0.8 : 1,
              }}
            >
              {loading ? (
                <><span className="spinner" /> Signing in...</>
              ) : (
                <>Sign In <ArrowRight size={16} /></>
              )}
            </button>
          </div>

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "var(--text-secondary)" }}>
            Don&apos;t have an account?{" "}
            <Link href="/signup" style={{ color: "#818cf8", textDecoration: "none", fontWeight: 500 }}>
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
