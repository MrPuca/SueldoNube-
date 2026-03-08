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
const logoTextStyle: React.CSSProperties = {
    fontSize: 22, fontWeight: 700,
    background: "linear-gradient(135deg, #6c63ff, #8b85ff)",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
};

export default function RegisterPage() {
    const router = useRouter();
    const supabase = createClient();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) { setError("Las contraseñas no coinciden"); return; }
        if (password.length < 6) { setError("La contraseña debe tener al menos 6 caracteres"); return; }
        setLoading(true);
        setError(null);
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) { setError(error.message); setLoading(false); return; }
        setSuccess(true);
        setLoading(false);
    };

    if (success) {
        return (
            <div style={containerStyle}>
                <div style={{ ...cardStyle, textAlign: "center" }} className="animate-fade-in">
                    <div style={{ fontSize: 48, marginBottom: 16 }}>📬</div>
                    <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>¡Revisá tu email!</h2>
                    <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 24 }}>
                        Te enviamos un link de confirmación a <strong>{email}</strong>
                    </p>
                    <Link href="/login"><button className="btn-secondary">Ir al login</button></Link>
                </div>
            </div>
        );
    }

    return (
        <div style={containerStyle}>
            <div style={cardStyle} className="animate-fade-in">
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
                    <span style={{ fontSize: 28 }}>💼</span>
                    <span style={logoTextStyle}>SueldoNube</span>
                </div>

                <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>Crear cuenta</h2>
                <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 28 }}>
                    Empezá a centralizar tus recibos hoy
                </p>

                <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div>
                        <label className="form-label" htmlFor="email">Email</label>
                        <input id="email" type="email" className="input-field" placeholder="tu@email.com"
                            value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div>
                        <label className="form-label" htmlFor="password">Contraseña</label>
                        <input id="password" type="password" className="input-field" placeholder="Mínimo 6 caracteres"
                            value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <div>
                        <label className="form-label" htmlFor="confirmPassword">Confirmá tu contraseña</label>
                        <input id="confirmPassword" type="password" className="input-field" placeholder="••••••••"
                            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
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
                                <span className="spinner" /> Creando cuenta...
                            </span>
                            : "Crear cuenta gratis"}
                    </button>
                </form>

                <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-secondary)", marginTop: 20 }}>
                    ¿Ya tenés cuenta?{" "}
                    <Link href="/login" style={{ color: "var(--accent-light)", textDecoration: "none", fontWeight: 500 }}>
                        Iniciar sesión
                    </Link>
                </p>
            </div>
        </div>
    );
}
