"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

type Recibo = {
    id: string;
    fecha_pago: string;
    periodo_mes: string;
    empresa: string | null;
    sueldo_bruto: number;
    sueldo_neto: number;
    retenciones: number | null;
    pdf_url: string | null;
};

function formatMoney(n: number) {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
    }).format(n);
}

function calcVariacion(recibos: Recibo[]): number | null {
    if (recibos.length < 2) return null;
    const last = recibos[0].sueldo_neto;
    const prev = recibos[1].sueldo_neto;
    return ((last - prev) / prev) * 100;
}

const S = {
    page: {} as React.CSSProperties,
    header: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28 } as React.CSSProperties,
    pageTitle: { fontSize: 26, fontWeight: 700, color: "var(--text-primary)" } as React.CSSProperties,
    pageSubtitle: { fontSize: 14, color: "var(--text-secondary)", marginTop: 4 } as React.CSSProperties,
    statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 } as React.CSSProperties,
    sectionTitle: { fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 16 } as React.CSSProperties,
    table: { width: "100%", borderCollapse: "collapse" as const },
    th: {
        textAlign: "left" as const, padding: "10px 24px", fontSize: 11, fontWeight: 600,
        color: "var(--text-muted)", textTransform: "uppercase" as const, letterSpacing: "0.8px",
        borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)",
    } as React.CSSProperties,
    td: { padding: "14px 24px", fontSize: 14, borderBottom: "1px solid var(--border)", color: "var(--text-primary)" } as React.CSSProperties,
    loading: { display: "flex", flexDirection: "column" as const, alignItems: "center", justifyContent: "center", minHeight: 300, gap: 16, color: "var(--text-secondary)" },
    empty: { textAlign: "center" as const, padding: "80px 24px" },
    emptyIcon: { fontSize: 56, marginBottom: 16 },
} as const;

export default function DashboardPage() {
    const supabase = createClient();
    const [recibos, setRecibos] = useState<Recibo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchRecibos() {
            const { data } = await supabase
                .from("recibos")
                .select("*")
                .order("fecha_pago", { ascending: false });
            setRecibos(data ?? []);
            setLoading(false);
        }
        fetchRecibos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const ultimoNeto = recibos[0]?.sueldo_neto ?? null;
    const promedio =
        recibos.length > 0
            ? recibos.reduce((acc, r) => acc + r.sueldo_neto, 0) / recibos.length
            : null;
    const variacion = calcVariacion(recibos);

    const chartData = [...recibos]
        .reverse()
        .map((r) => ({ mes: r.periodo_mes, neto: r.sueldo_neto, bruto: r.sueldo_bruto }));

    if (loading) {
        return (
            <div style={S.loading}>
                <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
                <p>Cargando tu historial...</p>
            </div>
        );
    }

    if (recibos.length === 0) {
        return (
            <div style={S.empty} className="animate-fade-in">
                <div style={S.emptyIcon}>📂</div>
                <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 8 }}>Todavía no cargaste ningún recibo</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
                    Subí tu primer recibo de sueldo y la IA extraerá los datos automáticamente.
                </p>
                <Link href="/upload">
                    <button className="btn-primary" style={{ width: "auto", marginTop: 16, padding: "12px 32px" }}>
                        Subir primer recibo ✨
                    </button>
                </Link>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div style={S.header}>
                <div>
                    <h1 style={S.pageTitle}>Panel de control</h1>
                    <p style={S.pageSubtitle}>Tu historial salarial de un vistazo</p>
                </div>
                <Link href="/upload">
                    <button className="btn-primary" style={{ width: "auto", padding: "10px 20px", fontSize: 13 }}>
                        + Subir recibo
                    </button>
                </Link>
            </div>

            {/* Stats */}
            <div style={S.statsGrid}>
                <div className="card">
                    <p className="stat-label">Último sueldo neto</p>
                    <p className="stat-value">{ultimoNeto ? formatMoney(ultimoNeto) : "—"}</p>
                    {variacion !== null && (
                        <span
                            className={`badge ${variacion >= 0 ? "badge-success" : "badge-danger"}`}
                            style={{ marginTop: 8, display: "inline-flex" }}
                        >
                            {variacion >= 0 ? "▲" : "▼"} {Math.abs(variacion).toFixed(1)}% vs mes anterior
                        </span>
                    )}
                </div>

                <div className="card">
                    <p className="stat-label">Promedio neto</p>
                    <p className="stat-value">{promedio ? formatMoney(promedio) : "—"}</p>
                    <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>
                        Basado en {recibos.length} recibo{recibos.length !== 1 ? "s" : ""}
                    </p>
                </div>

                <div className="card">
                    <p className="stat-label">Último bruto</p>
                    <p className="stat-value">{recibos[0] ? formatMoney(recibos[0].sueldo_bruto) : "—"}</p>
                    {recibos[0]?.empresa && (
                        <span className="badge badge-accent" style={{ marginTop: 8, display: "inline-flex" }}>
                            {recibos[0].empresa}
                        </span>
                    )}
                </div>
            </div>

            {/* Gráfico */}
            {chartData.length > 1 && (
                <div className="card" style={{ marginTop: 24 }}>
                    <h2 style={S.sectionTitle}>Evolución salarial</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis dataKey="mes" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                            <YAxis
                                tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                                tickFormatter={(v: number | string) => `$${(Number(v) / 1000).toFixed(0)}k`}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: "var(--bg-card)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 8,
                                    color: "var(--text-primary)",
                                    fontSize: 12,
                                }}
                                formatter={(value: number | undefined) => [value != null ? formatMoney(value) : "—", ""]}
                            />
                            <Line type="monotone" dataKey="neto" stroke="#6c63ff" strokeWidth={2} dot={{ fill: "#6c63ff", r: 4 }} name="Neto" />
                            <Line type="monotone" dataKey="bruto" stroke="#22d3a0" strokeWidth={2} strokeDasharray="4 4" dot={{ fill: "#22d3a0", r: 3 }} name="Bruto" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Tabla */}
            <div className="card" style={{ marginTop: 24, padding: 0, overflow: "hidden" }}>
                <div style={{ padding: "20px 24px 16px" }}>
                    <h2 style={{ ...S.sectionTitle, marginBottom: 0 }}>Historial de recibos</h2>
                </div>
                <div style={{ overflowX: "auto" }}>
                    <table style={S.table}>
                        <thead>
                            <tr>
                                <th style={S.th}>Período</th>
                                <th style={S.th}>Empresa</th>
                                <th style={S.th}>Sueldo Bruto</th>
                                <th style={S.th}>Sueldo Neto</th>
                                <th style={S.th}>Retenciones</th>
                                <th style={S.th}>PDF</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recibos.map((r) => (
                                <tr key={r.id} style={{ transition: "background 0.15s" }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-card-hover)")}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                                >
                                    <td style={S.td}><span className="badge badge-accent">{r.periodo_mes}</span></td>
                                    <td style={{ ...S.td, color: "var(--text-secondary)" }}>{r.empresa ?? "—"}</td>
                                    <td style={S.td}>{formatMoney(r.sueldo_bruto)}</td>
                                    <td style={{ ...S.td, fontWeight: 600, color: "var(--success)" }}>{formatMoney(r.sueldo_neto)}</td>
                                    <td style={{ ...S.td, color: "var(--danger)" }}>{r.retenciones ? formatMoney(r.retenciones) : "—"}</td>
                                    <td style={S.td}>
                                        {r.pdf_url ? (
                                            <a href={r.pdf_url} target="_blank" rel="noopener noreferrer"
                                                style={{ color: "var(--accent-light)", fontSize: 13 }}>
                                                Ver PDF ↗
                                            </a>
                                        ) : "—"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
