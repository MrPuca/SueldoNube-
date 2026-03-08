"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/upload", label: "Subir Recibo", icon: "📤" },
];

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link href="/dashboard" className="navbar-logo">
                    <span>💼</span>
                    <span className="navbar-logo-text">SueldoNube</span>
                </Link>

                <div className="navbar-links">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`navbar-link ${pathname === item.href ? "active" : ""}`}
                        >
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </div>

                <button onClick={handleLogout} className="navbar-logout" title="Cerrar sesión">
                    <span>🚪</span>
                    <span>Salir</span>
                </button>
            </div>

            <style jsx>{`
        .navbar {
          background: var(--bg-card);
          border-bottom: 1px solid var(--border);
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(12px);
        }
        .navbar-inner {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 24px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }
        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          font-size: 18px;
        }
        .navbar-logo-text {
          font-weight: 700;
          background: linear-gradient(135deg, #6c63ff, #8b85ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .navbar-links {
          display: flex;
          gap: 4px;
          flex: 1;
          justify-content: center;
        }
        .navbar-link {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          color: var(--text-secondary);
          transition: background 0.15s, color 0.15s;
        }
        .navbar-link:hover {
          background: var(--bg-card-hover);
          color: var(--text-primary);
        }
        .navbar-link.active {
          background: var(--accent-glow);
          color: var(--accent-light);
        }
        .navbar-logout {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 8px;
          background: transparent;
          border: 1px solid var(--border);
          color: var(--text-secondary);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s, background 0.15s;
        }
        .navbar-logout:hover {
          border-color: var(--danger);
          color: var(--danger);
          background: rgba(255, 92, 92, 0.08);
        }
      `}</style>
        </nav>
    );
}
