// src/app/dashboard/rapports/page.tsx
"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import Link from "next/link";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import styles from "./rapports.module.css";
import { useAuth } from "@/context/AuthContext";

export default function RapportsPage() {
  const { user } = useAuth();
  const [trends, setTrends] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);

  useEffect(() => {
    // 1. Charger les tendances temporelles
    api.get("/dashboard/stats/trends").then(res => setTrends(res.data));
    // 2. Charger la répartition par type
    api.get("/dashboard/stats/type").then(res => setTypes(res.data));
  }, []);

  const handleDownload = async () => {
    try {
      const response = await api.get("/dashboard/export", { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `rapport_criminalite_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Erreur lors du téléchargement");
    }
  };

  if (!user || user.role !== 'agent') return <div style={{padding:'2rem'}}>Accès interdit ⛔</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <Link href="/dashboard" style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>← Retour Dashboard</Link>
          <h1 style={{marginTop: '0.5rem'}}>Rapports & Analyses 📈</h1>
          <p style={{color: 'var(--text-secondary)'}}>Analyse statistique de la criminalité et export de données.</p>
        </div>
        <button onClick={handleDownload} className={styles.downloadBtn}>
          📥 Télécharger le rapport complet (.csv)
        </button>
      </div>

      <div className={styles.chartsGrid}>
        
        {/* Graphique 1 : Tendances Mensuelles */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Évolution des incidents (6 derniers mois)</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" name="Incidents" stroke="#2563eb" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graphique 2 : Répartition par Type */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Répartition par Type d'Infraction</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={types}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type_infraction" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" name="Nombre de cas" fill="#82ca9d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Section Analyse textuelle simple */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle} style={{textAlign:'left'}}>Résumé de l'analyse</h3>
        <ul style={{lineHeight: '1.8', color: 'var(--text-main)'}}>
          <li>
            <strong>Total des incidents enregistrés :</strong> {types.reduce((acc, curr) => acc + parseInt(curr.total), 0)}
          </li>
          <li>
            <strong>Type le plus fréquent :</strong> {types.length > 0 ? types.sort((a,b) => b.total - a.total)[0].type_infraction : '-'}
          </li>
          <li>
            <strong>Tendance actuelle :</strong> {trends.length > 1 && parseInt(trends[trends.length-1].total) > parseInt(trends[trends.length-2].total) 
              ? "🔴 En hausse ce mois-ci" 
              : "🟢 En baisse ou stable"}
          </li>
        </ul>
      </div>
    </div>
  );
}