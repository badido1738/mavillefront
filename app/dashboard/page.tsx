"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import api from "@/lib/api"; // On importe api mais on redéfinit l'interface localement pour être sûr
import { useAuth } from "@/context/AuthContext";
import styles from "./dashboard.module.css";

// Import dynamique de la carte
const Map = dynamic(() => import("@/components/Map"), { ssr: false });

// Interface complète du Signalement (adaptée avec les champs du JOIN backend)
interface Signalement {
  id: number;
  type_infraction: string;
  description: string;
  adresse: string;
  latitude: number;
  longitude: number;
  statut: string;
  created_at: string;
  user_id: number;
  // Champs ajoutés via la jointure SQL
  auteur_nom?: string;
  auteur_email?: string;
}

// Interface pour les statistiques
interface Stat {
  type_infraction: string;
  total: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  
  // Données
  const [signalements, setSignalements] = useState<Signalement[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  
  // Actions & UI
  const [loadingAction, setLoadingAction] = useState<number | null>(null);
  const [selectedSignalement, setSelectedSignalement] = useState<Signalement | null>(null);

  // Filtres
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSearch, setFilterSearch] = useState("");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sigRes, statRes] = await Promise.all([
        api.get("/signalements"),
        api.get("/dashboard/stats/type"),
      ]);
      setSignalements(sigRes.data);
      setStats(statRes.data);
    } catch (err) {
      console.error("Erreur chargement dashboard", err);
    }
  };

  // --- LOGIQUE DE FILTRAGE ---
  const filteredSignalements = useMemo(() => {
    return signalements.filter((s) => {
      if (filterType && s.type_infraction !== filterType) return false;
      if (filterStatus && s.statut !== filterStatus) return false;
      if (filterSearch) {
        const searchLower = filterSearch.toLowerCase();
        // Recherche étendue : Description, Adresse ET Nom du signaleur
        const textContent = `${s.description} ${s.adresse || ""} ${s.auteur_nom || ""}`.toLowerCase();
        if (!textContent.includes(searchLower)) return false;
      }
      const sDate = new Date(s.created_at);
      if (dateStart && sDate < new Date(dateStart)) return false;
      if (dateEnd) {
        const end = new Date(dateEnd);
        end.setHours(23, 59, 59);
        if (sDate > end) return false;
      }
      return true;
    });
  }, [signalements, filterType, filterStatus, filterSearch, dateStart, dateEnd]);

  const uniqueTypes = useMemo(() => {
    return Array.from(new Set(signalements.map((s) => s.type_infraction)));
  }, [signalements]);

  // Changer le statut
  const handleStatusChange = async (id: number, newStatus: string) => {
    if (!confirm(`Passer ce signalement en "${newStatus}" ?`)) return;

    setLoadingAction(id);
    try {
      await api.put(`/signalements/${id}`, { statut: newStatus });
      
      setSignalements((prev) =>
        prev.map((s) => (s.id === id ? { ...s, statut: newStatus } : s))
      );
      
      if (selectedSignalement && selectedSignalement.id === id) {
        setSelectedSignalement(prev => prev ? { ...prev, statut: newStatus } : null);
      }

    } catch (err) {
      alert("Erreur lors de la mise à jour du statut");
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  const resetFilters = () => {
    setFilterType("");
    setFilterStatus("");
    setFilterSearch("");
    setDateStart("");
    setDateEnd("");
  };

  if (!user || user.role !== "agent") {
    return <div style={{ padding: "2rem" }}>Accès réservé aux agents 👮‍♂️</div>;
  }

  return (
    <div>
      {/* En-tête */}
      <div className={styles.header}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Tableau de bord Agent</h1>
            <p style={{ color: "var(--text-secondary)" }}>
              Gérez les incidents et suivez l'état de la ville.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center" }}>
            <Link href="/dashboard/users" className="btn" style={{ background: "white", border: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-main)" }}>
              👥 Gérer les utilisateurs
            </Link>
            <Link href="/dashboard/rapports" className="btn" style={{ background: "white", border: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "0.5rem", marginLeft: "1rem", color: "var(--text-main)" }}>
              📊 Rapports & Stats
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Stats */}
        <div className={styles.card}>
          <h3 style={{ marginBottom: "1rem" }}>Incidents par Type</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {stats.map((s) => (
              <li key={s.type_infraction} style={{ padding: "0.75rem 0", borderBottom: "1px dashed #eee", display: "flex", justifyContent: "space-between" }}>
                <span style={{ textTransform: "capitalize" }}>{s.type_infraction}</span>
                <span style={{ fontWeight: "bold", background: "#eff6ff", color: "var(--primary)", padding: "2px 8px", borderRadius: "10px" }}>{s.total}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Carte Globale */}
        <div className={`${styles.card} ${styles.mapContainer}`}>
          <Map signalements={filteredSignalements} interactive={false} />
        </div>
      </div>

      {/* Liste */}
      <div className={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "1rem" }}>
          <h3 style={{ margin: 0 }}>Fil d'actualité ({filteredSignalements.length})</h3>
          
          {/* Filtres */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <input type="text" placeholder="🔍 Rechercher..." value={filterSearch} onChange={(e) => setFilterSearch(e.target.value)} style={{ padding: "0.4rem", border: "1px solid var(--border)", borderRadius: "4px" }} />
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ padding: "0.4rem", border: "1px solid var(--border)", borderRadius: "4px" }}>
              <option value="">Tous types</option>
              {uniqueTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: "0.4rem", border: "1px solid var(--border)", borderRadius: "4px" }}>
              <option value="">Tous statuts</option>
              <option value="soumis">🟡 Soumis</option>
              <option value="en_attente">🟠 En traitement</option>
              <option value="resolu">🟢 Résolu</option>
              <option value="rejete">🔴 Rejeté</option>
            </select>
            <button onClick={resetFilters} style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: "1.2rem" }} title="Réinitialiser">🔄</button>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Description</th>
                <th>Adresse</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredSignalements.map((s) => (
                <tr
                  key={s.id}
                  className={s.statut === "resolu" ? styles.rowResolved : styles.rowNew}
                  style={{ cursor: "pointer" }}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).tagName !== 'SELECT' && (e.target as HTMLElement).tagName !== 'OPTION') {
                      setSelectedSignalement(s);
                    }
                  }}
                >
                  <td>#{s.id}</td>
                  <td style={{ fontWeight: 600, textTransform: "capitalize" }}>{s.type_infraction}</td>
                  <td style={{ maxWidth: "250px", color: "var(--text-secondary)" }}>
                    {s.description.length > 40 ? s.description.substring(0, 40) + "..." : s.description}
                  </td>
                  <td style={{ fontSize: "0.9rem", color: "#475569", maxWidth: "200px" }}>
                    {s.adresse ? <span>📍 {s.adresse}</span> : <span style={{ fontStyle: "italic", color: "#94a3b8" }}>GPS</span>}
                  </td>
                  <td style={{ fontSize: "0.9rem", whiteSpace: "nowrap" }}>
                    {s.created_at ? new Date(s.created_at).toLocaleDateString() : "-"}
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    {loadingAction === s.id ? (
                      <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>⏳</span>
                    ) : (
                      <select
                        value={s.statut}
                        onChange={(e) => handleStatusChange(s.id, e.target.value)}
                        className={styles.statusSelect}
                        style={{
                          borderColor: s.statut === "resolu" ? "var(--success)" : s.statut === "rejete" ? "var(--danger)" : "var(--border)"
                        }}
                      >
                        <option value="soumis">🟡 Soumis</option>
                        <option value="en_attente">🟠 En traitement</option>
                        <option value="resolu">🟢 Résolu</option>
                        <option value="rejete">🔴 Rejeté</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODALE DE DÉTAILS AMÉLIORÉE --- */}
      {selectedSignalement && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000
        }}
        onClick={() => setSelectedSignalement(null)}
        >
          <div style={{
            background: "white", width: "90%", maxWidth: "900px", height: "80vh",
            borderRadius: "12px", display: "flex", flexDirection: "column", overflow: "hidden",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
          }}
          onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ padding: "1.5rem", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "1.5rem", textTransform: "capitalize" }}>
                  {selectedSignalement.type_infraction} <span style={{color: "#64748b", fontSize: "1rem"}}>#{selectedSignalement.id}</span>
                </h2>
                <p style={{ margin: "5px 0 0 0", color: "#64748b", fontSize: "0.9rem" }}>
                  Signalé le {new Date(selectedSignalement.created_at).toLocaleString('fr-FR')}
                </p>
              </div>
              <button onClick={() => setSelectedSignalement(null)} style={{ background: "none", border: "none", fontSize: "2rem", cursor: "pointer", lineHeight: 1 }}>&times;</button>
            </div>

            {/* Contenu */}
            <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
              
              {/* Colonne Gauche : Toutes les infos */}
              <div style={{ flex: 1, padding: "2rem", overflowY: "auto", borderRight: "1px solid #e2e8f0" }}>
                
                {/* --- NOUVEAU : INFOS DU SIGNALEUR --- */}
                <div style={{ marginBottom: "1.5rem", paddingBottom: "1.5rem", borderBottom: "1px solid #f1f5f9" }}>
                  <h3 style={{ fontSize: "1rem", color: "#334155", marginBottom: "0.8rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    👤 Informations Signaleur
                  </h3>
                  <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    <div style={{ fontWeight: "bold", fontSize: "1.05rem", marginBottom: "0.3rem" }}>
                      {selectedSignalement.auteur_nom || "Nom inconnu"}
                    </div>
                    <div style={{ color: "#64748b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      ✉️ {selectedSignalement.auteur_email ? (
                        <a href={`mailto:${selectedSignalement.auteur_email}`} style={{ color: "var(--primary)", textDecoration: "none" }}>
                          {selectedSignalement.auteur_email}
                        </a>
                      ) : "Email non disponible"}
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                  <h3 style={{ fontSize: "1rem", color: "#334155", marginBottom: "0.5rem" }}>Description</h3>
                  <p style={{ background: "#f1f5f9", padding: "1rem", borderRadius: "8px", lineHeight: "1.6" }}>
                    {selectedSignalement.description}
                  </p>
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                  <h3 style={{ fontSize: "1rem", color: "#334155", marginBottom: "0.5rem" }}>Lieu de l'incident</h3>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontSize: "1.5rem" }}>📍</span>
                    <div>
                      {/* Adresse sélectionnée */}
                      <div style={{ fontWeight: "bold" }}>{selectedSignalement.adresse || "Adresse non précisée"}</div>
                      <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                        GPS: {selectedSignalement.latitude}, {selectedSignalement.longitude}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: "1rem", color: "#334155", marginBottom: "0.5rem" }}>Traitement</h3>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.9rem" }}>Statut actuel :</label>
                  <select
                    value={selectedSignalement.statut}
                    onChange={(e) => handleStatusChange(selectedSignalement.id, e.target.value)}
                    style={{
                      width: "100%", padding: "0.8rem", borderRadius: "6px",
                      border: "1px solid #cbd5e1", fontSize: "1rem"
                    }}
                  >
                    <option value="soumis">🟡 Soumis</option>
                    <option value="en_attente">🟠 En traitement</option>
                    <option value="resolu">🟢 Résolu</option>
                    <option value="rejete">🔴 Rejeté</option>
                  </select>
                </div>
              </div>

              {/* Colonne Droite : Carte */}
              <div style={{ flex: 1, background: "#e2e8f0" }}>
                <Map signalements={[selectedSignalement]} interactive={false} />
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}