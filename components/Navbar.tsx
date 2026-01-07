"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Notifications from "./Notifications";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "1rem 2rem", background: "white", boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      position: "sticky", top: 0, zIndex: 100
    }}>
      {/* 1. GAUCHE */}
      <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.5rem" }}>🏙️</span>
          <span style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#1e293b" }}>Ma Ville</span>
        </Link>

        <div style={{ display: "flex", gap: "1.5rem" }}>
          <Link href="/portal/experience" style={{ textDecoration: "none", color: "#475569", fontWeight: "500", display: "flex", alignItems: "center", gap: "5px" }}>
            ⭐ Retours d'expérience
          </Link>
        </div>
      </div>

      {/* 2. DROITE */}
      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        {user ? (
          <>
            {/* Notifications */}
            <Notifications />

            {/* Infos User */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <span style={{ fontWeight: "bold", color: "#334155", fontSize: "0.9rem" }}>{user.nom}</span>
              <span style={{ fontSize: "0.8rem", color: "#64748b", textTransform: "capitalize" }}>{user.role}</span>
            </div>

            {/* Bouton Mon Espace */}
            <Link href={user.role === 'agent' ? "/dashboard" : "/portal"} style={{ textDecoration: "none", color: "white", background: "var(--primary, #2563eb)", padding: "0.5rem 1rem", borderRadius: "6px", fontWeight: "600", fontSize: "0.9rem" }}>
              Mon Espace
            </Link>

            {/* TEXTE DÉCONNEXION (Modifié) */}
            <button 
              onClick={handleLogout}
              style={{
                background: "none",
                border: "none",
                color: "#dc2626", // Rouge pour indiquer la sortie
                cursor: "pointer",
                fontWeight: "500",
                fontSize: "0.95rem",
                textDecoration: "underline",
                padding: 0,
                marginLeft: "0.5rem"
              }}
            >
              Déconnexion
            </button>
          </>
        ) : (
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
             <Link href="/login" style={{ textDecoration: "none", color: "#64748b", fontWeight: "600" }}>Se connecter</Link>
            <Link href="/register" style={{ textDecoration: "none", background: "var(--primary, #2563eb)", color: "white", padding: "0.6rem 1.2rem", borderRadius: "50px", fontWeight: "bold", boxShadow: "0 4px 6px rgba(37, 99, 235, 0.2)", fontSize: "0.9rem" }}>S'inscrire</Link>
          </div>
        )}
      </div>
    </nav>
  );
}