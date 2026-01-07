// src/app/portal/[id]/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import api, { Signalement } from "@/lib/api";
import styles from "./detail.module.css";

// ⚠️ J'ai retiré l'import de CommentSection car il ne sert plus ici

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function SignalementDetail() {
  const params = useParams();
  const [signalement, setSignalement] = useState<Signalement | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/signalements")
      .then((res) => {
        const found = res.data.find((s: Signalement) => s.id.toString() === params.id);
        setSignalement(found || null);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <div style={{textAlign:'center', marginTop:'2rem'}}>Chargement...</div>;
  if (!signalement) return <div>Signalement introuvable 😕</div>;

  return (
    <div className={styles.container}>
      <Link href="/portal" className={styles.backLink}>← Retour à la liste</Link>
      
      <div className={styles.header}>
        <h1 style={{fontSize: '2rem', marginBottom:'0.5rem'}}>{signalement.type_infraction}</h1>
        <span className={styles.status} style={{
             background: signalement.statut === 'resolu' ? '#dcfce7' : '#fff7ed',
             color: signalement.statut === 'resolu' ? '#166534' : '#9a3412',
             padding: '0.25rem 0.75rem', borderRadius: '99px', fontSize: '0.9rem', fontWeight: 600
        }}>
          Statut : {signalement.statut}
        </span>
      </div>

      <div className={styles.mapContainer}>
        <Map signalements={[signalement]} interactive={false} />
      </div>

      <div style={{ marginBottom: '3rem' }}>
        <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Description</h3>
        <p className={styles.description}>{signalement.description}</p>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          📅 Signalé le {signalement.created_at ? new Date(signalement.created_at).toLocaleDateString() : 'Date inconnue'}
        </p>
      </div>

      {/* 🚫 ANCIENNEMENT : <CommentSection signalementId={signalement.id} /> 
          ✅ MAINTENANT : Supprimé car les commentaires sont désormais globaux (page /portal/experience)
      */}
      
    </div>
  );
}