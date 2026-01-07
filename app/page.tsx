"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext"; // 1. On importe le contexte

export default function HomePage() {
  const { user } = useAuth(); // 2. On récupère l'utilisateur connecté

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f0f9ff 0%, #cbebff 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem",
      textAlign: "center"
    }}>
      
      {/* Titre et Logo */}
      <h1 style={{ 
        fontSize: "3rem", 
        color: "#0f172a", 
        marginBottom: "1rem",
        fontWeight: "800"
      }}>
        Ma Ville 🏙️
      </h1>
      
      <p style={{ 
        fontSize: "1.25rem", 
        color: "#475569", 
        marginBottom: "3rem", 
        maxWidth: "600px" 
      }}>
        Ensemble, améliorons notre cadre de vie. Signalez les incidents en temps réel pour une ville plus propre et plus sûre.
      </p>

      {/* Les 3 Messages Motivants (Cartes) */}
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "1.5rem",
        marginBottom: "3rem",
        width: "100%",
        maxWidth: "1000px"
      }}>
        
        {/* Carte 1 */}
        <div style={cardStyle}>
          <div style={iconStyle}>✨</div>
          <h3 style={titleStyle}>Soyez acteur</h3>
          <p style={textStyle}>Ne laissez plus les problèmes s'installer. Un simple signalement permet d'agir rapidement.</p>
        </div>

        {/* Carte 2 */}
        <div style={cardStyle}>
          <div style={iconStyle}>📸</div>
          <h3 style={titleStyle}>Simple et Rapide</h3>
          <p style={textStyle}>Prenez une photo, ajoutez une description et envoyez. C'est fait en moins de 30 secondes.</p>
        </div>

        {/* Carte 3 */}
        <div style={cardStyle}>
          <div style={iconStyle}>🤝</div>
          <h3 style={titleStyle}>Communauté</h3>
          <p style={textStyle}>Contribuez au bien-être de vos voisins et aidez les services de la ville à être plus efficaces.</p>
        </div>
      </div>

      {/* --- ZONE DES BOUTONS (Conditionnelle) --- */}
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
        
        {user ? (
          // ✅ CAS CONNECTÉ : On affiche un seul bouton vers le dashboard/portal
          <Link href={user.role === 'agent' ? "/dashboard" : "/portal"} style={{ textDecoration: 'none' }}>
            <button style={primaryButtonStyle}
              onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.05)"}
              onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"}
            >
              Accéder à mon espace 🚀
            </button>
          </Link>
        ) : (
          // ❌ CAS NON CONNECTÉ : On affiche Connexion + Inscription
          <>
            <Link href="/login" style={{ textDecoration: 'none' }}>
              <button style={primaryButtonStyle}
                onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.05)"}
                onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"}
              >
                Se connecter 🔑
              </button>
            </Link>

            <Link href="/register" style={{ textDecoration: 'none' }}>
              <button style={secondaryButtonStyle}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                  e.currentTarget.style.background = "#eff6ff";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.background = "white";
                }}
              >
                Créer un compte ✨
              </button>
            </Link>
          </>
        )}

      </div>
    </div>
  );
}

// --- Styles objets ---

const cardStyle: React.CSSProperties = {
  background: "white",
  padding: "2rem",
  borderRadius: "1rem",
  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
  flex: "1 1 250px",
  maxWidth: "350px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
};

const iconStyle: React.CSSProperties = {
  fontSize: "2.5rem",
  marginBottom: "1rem",
  background: "#eff6ff",
  width: "60px",
  height: "60px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "50%",
};

const titleStyle: React.CSSProperties = {
  fontSize: "1.2rem",
  marginBottom: "0.5rem",
  color: "#1e293b",
};

const textStyle: React.CSSProperties = {
  color: "#64748b",
  lineHeight: "1.5",
  fontSize: "0.95rem",
};

// Style Bouton Plein (Bleu)
const primaryButtonStyle: React.CSSProperties = {
  padding: "1rem 2rem",
  fontSize: "1.1rem",
  fontWeight: "bold",
  color: "white",
  background: "var(--primary, #2563eb)",
  border: "none",
  borderRadius: "50px",
  cursor: "pointer",
  boxShadow: "0 4px 6px rgba(37, 99, 235, 0.3)",
  transition: "all 0.2s ease",
  minWidth: "180px"
};

// Style Bouton Contour (Blanc avec bordure bleue)
const secondaryButtonStyle: React.CSSProperties = {
  padding: "1rem 2rem",
  fontSize: "1.1rem",
  fontWeight: "bold",
  color: "var(--primary, #2563eb)",
  background: "white",
  border: "2px solid var(--primary, #2563eb)",
  borderRadius: "50px",
  cursor: "pointer",
  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
  transition: "all 0.2s ease",
  minWidth: "180px"
};