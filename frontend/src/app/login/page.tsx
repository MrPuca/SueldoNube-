"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const containerStyle: React.CSSProperties = {
  minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
  padding: 24,
  background: "radial-gradient(ellipse at top, rgba(108,99,255,0.08) 0%, var(--bg-primary) 60%)",
};
const cardStyle: React.CSSProperties = {
  width: "100%", maxWidth: 420, background: "var(--bg-card)",
  border: "1px solid var(--border)", borderRadius: 24, padding: "40px 36px",
};

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); return; }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle} className="animate-fade-in">
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
          <span style={{ fontSize: 28 }}>💼</span>
          <span style={{
            fontSize: 22, fontWeight: 700,
            background: "linear-gradient(135deg, #6c63ff, #8b85ff)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>SueldoNube</span>
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>Bienvenido de vuelta</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 28 }}>
          Ingresá a tu cuenta para continuar
        </p>

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label className="form-label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input-field" placeholder="tu@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div>
            <label className="form-label" htmlFor="password">Contraseña</label>
            <input id="password" type="password" className="input-field" placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>

          {error && (
            <div style={{
              background: "rgba(255,92,92,0.1)", border: "1px solid rgba(255,92,92,0.3)",
              borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "var(--danger)",
              display: "flex", gap: 8, alignItems: "center",
            }}>
              ⚠️ {error}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <span className="spinner" /> Ingresando...
              </span>
              : "Ingresar"}
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-secondary)", marginTop: 20 }}>
          ¿No tenés cuenta?{" "}
          <Link href="/register" style={{ color: "var(--accent-light)", textDecoration: "none", fontWeight: 500 }}>
            Registrarte gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
