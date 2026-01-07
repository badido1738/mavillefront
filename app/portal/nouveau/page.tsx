"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import dynamic from "next/dynamic";
import styles from "./nouveau.module.css";

// Import dynamique de la carte
const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function NouveauSignalement() {
  const router = useRouter();
  const { user } = useAuth();
  
  // États
  const [form, setForm] = useState({ type: "", desc: "" });
  const [customType, setCustomType] = useState("");
  
  // États pour la localisation
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [address, setAddress] = useState<string>(""); // Pour stocker l'adresse texte
  const [loadingAddress, setLoadingAddress] = useState(false); // Petit chargement adresse
  
  const [loading, setLoading] = useState(false); // Chargement envoi formulaire

  useEffect(() => {
    if (!user) router.push("/login");
  }, [user, router]);

  // 🔥 FONCTION MAGIQUE : Convertit Lat/Lng en Adresse réelle
  const handleLocationSelect = async (lat: number, lng: number) => {
    setCoords({ lat, lng });
    setLoadingAddress(true);
    setAddress("Recherche de l'adresse...");

    try {
      // Appel à l'API gratuite de OpenStreetMap (Nominatim)
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();

      if (data && data.display_name) {
        // On récupère l'adresse formatée
        setAddress(data.display_name);
      } else {
        setAddress("Adresse inconnue");
      }
    } catch (error) {
      console.error("Erreur géocodage", error);
      setAddress("Impossible de récupérer l'adresse");
    } finally {
      setLoadingAddress(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coords) return alert("📍 Veuillez cliquer sur la carte pour localiser l'incident !");
    
    if (form.type === "autre" && !customType.trim()) {
      return alert("Veuillez préciser le type d'incident.");
    }

    setLoading(true);

    try {
      const finalType = form.type === "autre" ? customType : form.type;

      await api.post("/signalements", {
        type_infraction: finalType,
        description: form.desc,
        latitude: coords.lat,
        longitude: coords.lng,
        adresse: address, // ✅ On peut maintenant envoyer l'adresse détectée au backend si ta BDD a une colonne 'adresse'
        user_id: user?.id
      });
      
      alert("Signalement envoyé avec succès !");
      router.push("/portal");
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'envoi.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div>
      <h1 style={{marginBottom: '2rem', fontSize: '1.8rem', color: '#1e293b'}}>
        Nouveau Signalement 🚨
      </h1>
      
      <div className={styles.container}>
        {/* COLONNE GAUCHE : Formulaire */}
        <form className={styles.formCard} onSubmit={handleSubmit}>
          
          <div className={styles.inputGroup}>
            <label className={styles.label}>Type d'infraction</label>
            <select 
              className={styles.select} 
              required 
              value={form.type}
              onChange={e => setForm({...form, type: e.target.value})}
            >
              <option value="">Sélectionner...</option>
              <option value="vol">💰 Vol / Cambriolage</option>
              <option value="agression">👊 Agression / Violence</option>
              <option value="vandalisme">🎨 Vandalisme / Dégradation</option>
              <option value="tapage">📢 Tapage nocturne</option>
              <option value="trafic">💊 Trafic illégal</option>
              <option value="accident">💥 Accident de la route</option>
              <option value="autre">📝 Autre (Préciser)...</option>
            </select>
          </div>

          {form.type === "autre" && (
            <div className={styles.inputGroup} style={{ animation: "fadeIn 0.3s" }}>
              <label className={styles.label}>Précisez la nature de l'incident</label>
              <input
                type="text"
                className={styles.select}
                placeholder="Ex: Intrusion, Incendie..."
                required
                value={customType}
                onChange={(e) => setCustomType(e.target.value)}
                style={{ borderLeft: "4px solid var(--primary, #2563eb)" }}
              />
            </div>
          )}
          
          <div className={styles.inputGroup}>
            <label className={styles.label}>Description des faits</label>
            <textarea 
              className={styles.textarea} 
              rows={5} 
              required
              placeholder="Décrivez la situation..."
              value={form.desc}
              onChange={e => setForm({...form, desc: e.target.value})}
            />
          </div>

          {/* ZONE D'AFFICHAGE DE L'ADRESSE */}
          <div style={{
            marginBottom: '1.5rem', 
            padding: '12px', 
            borderRadius: '8px',
            background: coords ? '#f0fdf4' : '#fef2f2',
            color: coords ? '#166534' : '#991b1b',
            border: coords ? '1px solid #bbf7d0' : '1px solid #fecaca',
            fontSize: '0.9rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px'
          }}>
            {!coords ? (
              <span style={{fontWeight: 'bold'}}>📍 Cliquez sur la carte pour localiser l'incident</span>
            ) : (
              <>
                <div style={{fontWeight: 'bold'}}>✅ Position validée</div>
                {loadingAddress ? (
                  <div style={{fontStyle: 'italic', color: '#64748b'}}>🔍 Recherche de l'adresse...</div>
                ) : (
                  <div style={{display: 'flex', gap: '5px', alignItems: 'flex-start'}}>
                    <span>🏠</span>
                    <span>{address}</span>
                  </div>
                )}
                {/* On garde les coordonnées en petit pour le debug ou la précision */}
                <div style={{fontSize: '0.75rem', color: '#94a3b8', marginTop: '5px'}}>
                  GPS: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </div>
              </>
            )}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{
              width: '100%', 
              padding: '0.8rem', 
              fontSize: '1rem', 
              fontWeight: 'bold',
              background: 'var(--primary, #2563eb)',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'wait' : 'pointer',
              opacity: loading ? 0.7 : 1
            }}
            disabled={loading}
          >
            {loading ? "Envoi en cours..." : "Envoyer le signalement 🚀"}
          </button>
        </form>

        {/* COLONNE DROITE : Carte */}
        <div className={styles.mapArea}>
          {/* On passe notre nouvelle fonction handleLocationSelect au lieu du simple setCoords */}
          <Map 
            interactive={true} 
            onLocationSelect={handleLocationSelect} 
          />
        </div>
      </div>
    </div>
  );
}