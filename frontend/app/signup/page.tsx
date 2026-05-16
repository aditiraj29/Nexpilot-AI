"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bot, User, Mail, Lock, ArrowRight, Eye, EyeOff, Check } from "lucide-react";

import NexLogo from "@/components/NexLogo";

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const passwordStrength = () => {
    const p = formData.password;
    if (p.length === 0) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  };

  const strengthColors = ["", "#ef4444", "#f59e0b", "#22c55e", "#22c55e"];
  const strengthLabels = ["", "Weak", "Fair", "Strong", "Very Strong"];
  const strength = passwordStrength();

  const handleSignup = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);

    // Simulate network delay
    await new Promise(r => setTimeout(r, 1200));

    // Store user in localStorage (mock — replace with real API when backend is ready)
    const users = JSON.parse(localStorage.getItem("nexpilot_users") || "[]");
    const exists = users.find((u: any) => u.email === formData.email);
    if (exists) {
      toast.error("An account with this email already exists");
      setLoading(false);
      return;
    }
    users.push({ name: formData.name, email: formData.email, password: formData.password });
    localStorage.setItem("nexpilot_users", JSON.stringify(users));

    toast.success("Account created! Please sign in.");
    setLoading(false);
    router.push("/login");
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg-primary)", padding: 24, position: "relative", overflow: "hidden",
    }}>
      {/* Animated background orbs */}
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
            Create your free workspace
          </p>
        </div>

        <div className="auth-card animate-slide-up" style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: 20, padding: 36,
        }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 28, letterSpacing: "-0.5px" }}>
            Get started
          </h1>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="input-group">
              <label style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Full name</label>
              <div style={{ position: "relative" }}>
                <User size={16} color="var(--text-secondary)" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                <input
                  type="text" placeholder="Your name" className="input-field" style={{ paddingLeft: 42 }}
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div className="input-group">
              <label style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Email address</label>
              <div style={{ position: "relative" }}>
                <Mail size={16} color="var(--text-secondary)" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                <input
                  type="email" placeholder="you@example.com" className="input-field" style={{ paddingLeft: 42 }}
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="input-group">
              <label style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={16} color="var(--text-secondary)" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                <input
                  type={showPass ? "text" : "password"} placeholder="Min. 6 characters" className="input-field"
                  style={{ paddingLeft: 42, paddingRight: 42 }}
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  onKeyDown={e => e.key === "Enter" && handleSignup()}
                />
                <button onClick={() => setShowPass(!showPass)} style={{
                  position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", display: "flex",
                }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {formData.password.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 3, borderRadius: 2,
                        background: i <= strength ? strengthColors[strength] : "var(--border)",
                        transition: "background 0.3s",
                      }} />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, color: strengthColors[strength] }}>{strengthLabels[strength]}</span>
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "8px 0" }}>
              {["Free forever plan", "No credit card required", "5 AI agents included"].map(perk => (
                <div key={perk} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-secondary)" }}>
                  <Check size={14} color="#22c55e" />
                  {perk}
                </div>
              ))}
            </div>

            <button
              onClick={handleSignup}
              disabled={loading}
              className="glow-btn"
              style={{
                width: "100%", padding: "13px", borderRadius: 10, border: "none",
                color: "white", cursor: loading ? "not-allowed" : "pointer",
                fontSize: 15, fontWeight: 600,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                opacity: loading ? 0.8 : 1,
              }}
            >
              {loading ? (
                <><span className="spinner" /> Creating account...</>
              ) : (
                <>Create Account <ArrowRight size={16} /></>
              )}
            </button>
          </div>

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "var(--text-secondary)" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#818cf8", textDecoration: "none", fontWeight: 500 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
