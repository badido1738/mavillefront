// src/app/portal/experience/page.tsx
"use client";
import ReviewSystem from "@/components/ReviewSystem";
import Link from "next/link";

export default function ExperienceSystemePage() {
  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      <div style={{ marginBottom: "2rem", borderBottom: "1px solid var(--border)", paddingBottom: "1rem" }}>
        <Link href="/portal" style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
          ← Retour
        </Link>
        <h1 style={{ marginTop: "1rem", color: "var(--primary)" }}>Votre Avis nous intéresse ⭐</h1>
        <p style={{ color: "var(--text-main)", marginTop: "0.5rem" }}>
          Comment évaluez-vous l'efficacité de notre plateforme et la réactivité des services ?
        </p>
      </div>
      
      {/* Intégration du système d'étoiles */}
      <ReviewSystem />
    </div>
  );
}