"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type ReciboData = {
    fecha_pago: string;
    periodo_mes: string;
    empresa: string | null;
    sueldo_bruto: number;
    sueldo_neto: number;
    retenciones: number | null;
    conceptos_json: Record<string, number> | null;
};

type Step = "idle" | "processing" | "review" | "saving" | "done" | "error";

const S = {
    pageHeader: { marginBottom: 28 } as React.CSSProperties,
    pageTitle: { fontSize: 26, fontWeight: 700, color: "var(--text-primary)" } as React.CSSProperties,
    pageSubtitle: { fontSize: 14, color: "var(--text-secondary)", marginTop: 4 } as React.CSSProperties,
    processing: {
        display: "flex", flexDirection: "column" as const, alignItems: "center",
        justifyContent: "center", gap: 16, minHeight: 260, textAlign: "center" as const,
    },
    reviewHeader: { marginBottom: 24 } as React.CSSProperties,
    formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 } as React.CSSProperties,
    reviewActions: {
        display: "flex", justifyContent: "flex-end", gap: 12,
        marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--border)",
    } as React.CSSProperties,
    errorBox: {
        background: "rgba(255,92,92,0.1)", border: "1px solid rgba(255,92,92,0.3)",
        borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "var(--danger)",
        display: "flex", gap: 8, alignItems: "center",
    } as React.CSSProperties,
    divider: {
        textAlign: "center" as const, fontSize: 13, color: "var(--text-muted)", margin: "20px 0",
        display: "flex", alignItems: "center", gap: 12,
    },
    dividerLine: { flex: 1, height: 1, background: "var(--border)" } as React.CSSProperties,
};

export default function UploadPage() {
    const supabase = createClient();
    const router = useRouter();

    const [step, setStep] = useState<Step>("idle");
    const [form, setForm] = useState<ReciboData | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [manualMode, setManualMode] = useState(false);

    const emptyForm: ReciboData = {
        fecha_pago: new Date().toISOString().split("T")[0],
        periodo_mes: `${String(new Date().getMonth() + 1).padStart(2, "0")}-${new Date().getFullYear()}`,
        empresa: null,
        sueldo_bruto: 0,
        sueldo_neto: 0,
        retenciones: null,
        conceptos_json: null,
    };

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;
        setPdfFile(file);
        setStep("processing");
        setErrorMsg(null);

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { router.push("/login"); return; }

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await fetch(`${API_URL}/recibos/upload`, {
                method: "POST",
                headers: { Authorization: `Bearer ${session.access_token}` },
                body: formData,
            });

            if (res.status === 415) {
                setStep("review");
                setManualMode(true);
                setForm(emptyForm);
                return;
            }

            if (!res.ok) {
                const err = await res.json() as { detail: string };
                throw new Error(err.detail ?? "Error desconocido");
            }

            const data = await res.json() as ReciboData;
            setForm(data);
            setStep("review");
        } catch (e) {
            setErrorMsg((e as Error).message);
            setStep("error");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { "application/pdf": [".pdf"] },
        maxFiles: 1,
        disabled: step !== "idle",
    });

    const handleChange = (key: keyof ReciboData) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const numericKeys = ["sueldo_bruto", "sueldo_neto", "retenciones"];
        const value = numericKeys.includes(key)
            ? (parseFloat(e.target.value) || 0)
            : (e.target.value || null);
        setForm((prev) => prev ? { ...prev, [key]: value } : prev);
    };

    const handleSave = async () => {
        if (!form) return;
        setStep("saving");

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { router.push("/login"); return; }

        try {
            let pdf_url: string | null = null;
            if (pdfFile) {
                const path = `${session.user.id}/${form.periodo_mes}.pdf`;
                const { error: uploadErr } = await supabase.storage
                    .from("recibos-pdf")
                    .upload(path, pdfFile, { upsert: true });
                if (!uploadErr) {
                    const { data: urlData } = supabase.storage.from("recibos-pdf").getPublicUrl(path);
                    pdf_url = urlData.publicUrl;
                }
            }

            const params = pdf_url ? `?pdf_url=${encodeURIComponent(pdf_url)}` : "";
            const res = await fetch(`${API_URL}/recibos/${params}`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
                body: JSON.stringify(form),
            });

            if (!res.ok) throw new Error("Error al guardar el recibo");
            setStep("done");
        } catch (e) {
            setErrorMsg((e as Error).message);
            setStep("error");
        }
    };

    const resetAll = () => {
        setStep("idle");
        setForm(null);
        setErrorMsg(null);
        setPdfFile(null);
        setManualMode(false);
    };

    return (
        <div className="animate-fade-in">
            <div style={S.pageHeader}>
                <h1 style={S.pageTitle}>Subir recibo</h1>
                <p style={S.pageSubtitle}>La IA extraerá los datos automáticamente</p>
            </div>

            {/* Paso 1: Dropzone */}
            {step === "idle" && (
                <div className="card">
                    <div
                        {...getRootProps()}
                        className={`dropzone${isDragActive ? " active" : ""}`}
                    >
                        <input {...getInputProps()} />
                        <div style={{ fontSize: 48, marginBottom: 12 }}>📄</div>
                        <p style={{ fontSize: 18, fontWeight: 600 }}>
                            {isDragActive ? "¡Soltá el PDF acá!" : "Arrastrá tu recibo en PDF"}
                        </p>
                        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                            o hacé click para seleccionarlo
                        </p>
                        <span className="badge badge-accent" style={{ marginTop: 12, display: "inline-flex" }}>
                            PDF · Máx. 10 MB
                        </span>
                    </div>

                    <div style={S.divider}>
                        <div style={S.dividerLine} />
                        <span>o</span>
                        <div style={S.dividerLine} />
                    </div>

                    <button
                        className="btn-secondary"
                        onClick={() => { setManualMode(true); setForm(emptyForm); setStep("review"); }}
                    >
                        ✍️ &nbsp;Ingresar datos manualmente
                    </button>
                </div>
            )}

            {/* Paso 2: Procesando */}
            {step === "processing" && (
                <div className="card" style={S.processing}>
                    <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
                    <h2 style={{ fontSize: 20, fontWeight: 600 }}>Analizando tu recibo...</h2>
                    <p style={{ color: "var(--text-secondary)", fontSize: 14, maxWidth: 320 }}>
                        La IA está extrayendo los datos del PDF. Esto tarda unos segundos.
                    </p>
                </div>
            )}

            {/* Paso 3: Revisión */}
            {step === "review" && form && (
                <div className="card animate-fade-in">
                    <div style={S.reviewHeader}>
                        <h2 style={{ fontSize: 16, fontWeight: 600 }}>
                            {manualMode ? "✍️ Ingreso manual" : "✅ Datos extraídos — Revisá y confirmá"}
                        </h2>
                        {!manualMode && (
                            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                                La IA procesó tu PDF. Corregí cualquier error antes de guardar.
                            </p>
                        )}
                    </div>

                    <div style={S.formGrid}>
                        <div>
                            <label className="form-label">Período (MM-YYYY)</label>
                            <input className="input-field" value={form.periodo_mes} onChange={handleChange("periodo_mes")} placeholder="02-2026" />
                        </div>
                        <div>
                            <label className="form-label">Fecha de pago</label>
                            <input className="input-field" type="date" value={form.fecha_pago} onChange={handleChange("fecha_pago")} />
                        </div>
                        <div style={{ gridColumn: "1 / -1" }}>
                            <label className="form-label">Empresa / Empleador</label>
                            <input className="input-field" value={form.empresa ?? ""} onChange={handleChange("empresa")} placeholder="Nombre del empleador (opcional)" />
                        </div>
                        <div>
                            <label className="form-label">Sueldo Bruto ($)</label>
                            <input className="input-field" type="number" value={form.sueldo_bruto} onChange={handleChange("sueldo_bruto")} />
                        </div>
                        <div>
                            <label className="form-label">Sueldo Neto ($)</label>
                            <input className="input-field" type="number" value={form.sueldo_neto} onChange={handleChange("sueldo_neto")} />
                        </div>
                        <div>
                            <label className="form-label">Retenciones ($)</label>
                            <input className="input-field" type="number" value={form.retenciones ?? ""} onChange={handleChange("retenciones")} placeholder="Opcional" />
                        </div>
                    </div>

                    <div style={S.reviewActions}>
                        <button className="btn-secondary" onClick={resetAll} style={{ width: "auto", padding: "10px 20px" }}>← Volver</button>
                        <button className="btn-primary" onClick={handleSave} style={{ width: "auto", padding: "10px 28px" }}>Guardar recibo ✓</button>
                    </div>
                </div>
            )}

            {/* Guardando */}
            {step === "saving" && (
                <div className="card" style={S.processing}>
                    <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
                    <h2 style={{ fontSize: 20, fontWeight: 600 }}>Guardando...</h2>
                </div>
            )}

            {/* Éxito */}
            {step === "done" && (
                <div className="card animate-fade-in" style={S.processing}>
                    <div style={{ fontSize: 52 }}>🎉</div>
                    <h2 style={{ fontSize: 20, fontWeight: 600 }}>¡Recibo guardado!</h2>
                    <p style={{ color: "var(--text-secondary)" }}>Tu historial se actualizó correctamente.</p>
                    <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <button className="btn-secondary" onClick={resetAll} style={{ width: "auto", padding: "10px 20px" }}>Subir otro</button>
                        <button className="btn-primary" onClick={() => router.push("/dashboard")} style={{ width: "auto", padding: "10px 20px" }}>Ver dashboard →</button>
                    </div>
                </div>
            )}

            {/* Error */}
            {step === "error" && (
                <div className="card animate-fade-in" style={S.processing}>
                    <div style={{ fontSize: 48 }}>⚠️</div>
                    <h2 style={{ fontSize: 20, fontWeight: 600 }}>Algo salió mal</h2>
                    <div style={{ ...S.errorBox, maxWidth: 400, justifyContent: "center" }}>{errorMsg}</div>
                    <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                        <button className="btn-secondary" onClick={resetAll} style={{ width: "auto", padding: "10px 20px" }}>Intentar de nuevo</button>
                        <button className="btn-primary"
                            onClick={() => { setManualMode(true); setForm(emptyForm); setStep("review"); }}
                            style={{ width: "auto", padding: "10px 20px" }}>
                            Ingresar manualmente
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
