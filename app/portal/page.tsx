// src/app/portal/page.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import api, { Signalement } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import styles from "./portal.module.css";

export default function PortailCitoyen() {
  const { user, isLoading } = useAuth();
  const [signalements, setSignalements] = useState<Signalement[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (user) {
      api.get("/signalements")
        .then((res) => setSignalements(res.data))
        .catch((err) => console.error(err))
        .finally(() => setLoadingData(false));
    }
  }, [user]);

  if (isLoading || loadingData) return <div style={{textAlign: 'center', marginTop: '2rem'}}>Chargement...</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Mes Signalements</h1>
          <p style={{color: 'var(--text-secondary)'}}>Suivez l'état de vos demandes</p>
        </div>
        <Link href="/portal/nouveau" className="btn btn-primary">
          + Nouveau signalement
        </Link>
      </div>

      {signalements.length === 0 ? (
        <div className={styles.emptyState}>
          <h3>Aucun signalement pour le moment 🤷‍♂️</h3>
          <p style={{marginBottom: '1.5rem'}}>Vous n'avez pas encore signalé d'incident.</p>
          <Link href="/portal/nouveau" className="btn btn-primary">
            Commencer maintenant
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {signalements.map((s) => (
            <div key={s.id} className={styles.card}>
              <div>
                <div className={styles.cardHeader}>
                  <span className={styles.type}>{s.type_infraction}</span>
                  {/* Affichage du badge avec la classe CSS dynamique correspondant au statut */}
                  <span className={`${styles.badge} ${styles[s.statut] || ''}`}>
                    {s.statut.replace('_', ' ')}
                  </span>
                </div>
                
                <p className={styles.description}>
                  {s.description.length > 80 
                    ? s.description.substring(0, 80) + "..." 
                    : s.description}
                </p>
              </div>

              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem'}}>
                <span className={styles.date}>
                  📅 {s.created_at ? new Date(s.created_at).toLocaleDateString() : 'Date inconnue'}
                </span>
                {/* Tu pourras ajouter un lien vers le détail plus tard si tu veux */}
                {/* <Link href={`/portal/${s.id}`} style={{fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 600}}>
                  Voir détails →
                </Link> */}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}