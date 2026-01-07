"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();

  // 1. État avec "mot_de_passe" (identique à ton backend)
  const [formData, setFormData] = useState({
    nom: "",
    email: "",
    mot_de_passe: "", 
  });
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // La fonction générique fonctionne toujours parfaitement
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 2. Plus besoin de conversion ! On envoie direct les données
      await api.post("/auth/register", {
        nom: formData.nom,
        email: formData.email,
        mot_de_passe: formData.mot_de_passe, // C'est aligné ✅
        role: "signaleur"
      });

      alert("Compte créé avec succès ! Connectez-vous.");
      router.push("/login");

    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("Une erreur est survenue lors de l'inscription.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", backgroundColor: "#f3f4f6" }}>
      <div style={{ background: "white", padding: "2rem", borderRadius: "8px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px" }}>
        <h1 style={{ textAlign: "center", marginBottom: "1.5rem", color: "#1f2937" }}>Inscription ✨</h1>

        {error && (
          <div style={{ background: "#fee2e2", color: "#991b1b", padding: "0.75rem", borderRadius: "4px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          
          <div>
            <label style={labelStyle}>Nom complet</label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              required
              placeholder="Ex: Jean Dupont"
              autoComplete="off"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="jean@mail.com"
              autoComplete="new-password"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Mot de passe</label>
            <input
              type="password"
              name="mot_de_passe" // ⚠️ Changé ici : Doit matcher le state
              value={formData.mot_de_passe} // ⚠️ Changé ici
              onChange={handleChange}
              required
              minLength={6}
              placeholder="******"
              autoComplete="new-password"
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "1rem",
              background: "var(--primary, #2563eb)",
              color: "white",
              padding: "0.75rem",
              border: "none",
              borderRadius: "4px",
              cursor: loading ? "wait" : "pointer",
              fontWeight: "bold",
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "Création..." : "Créer mon compte"}
          </button>
        </form>

        <p style={{ marginTop: "1.5rem", textAlign: "center", fontSize: "0.9rem", color: "#6b7280" }}>
          Déjà un compte ? <Link href="/login" style={{ color: "var(--primary, #2563eb)", textDecoration: "none" }}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: "block", marginBottom: "0.5rem", fontSize: "0.9rem", color: "#374151" };
const inputStyle: React.CSSProperties = { width: "100%", padding: "0.5rem", border: "1px solid #d1d5db", borderRadius: "4px" };