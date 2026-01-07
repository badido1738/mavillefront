// src/components/ReviewSystem.tsx
"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api"; // Assure-toi que ce chemin est bon
import { useAuth } from "@/context/AuthContext";
import styles from "./ReviewSystem.module.css";

interface Review {
  id: number;
  auteur: string;
  contenu: string;
  note: number; // 1-5
  created_at: string;
}

export default function ReviewSystem() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState("");
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);

  // Charger les avis au montage
  useEffect(() => {
    api.get("/commentaires")
      .then((res) => setReviews(res.data))
      .catch((err) => console.error("Erreur chargement avis", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.trim() || !user) return;

    setLoading(true);
    try {
      // 1. Envoyer le nouvel avis
      await api.post("/commentaires", {
        utilisateur_id: user.id,
        contenu: newReview,
        note: rating
      });
      
      // 2. Recharger la liste pour voir l'avis immédiatement
      const res = await api.get("/commentaires");
      setReviews(res.data);
      
      // 3. Reset du formulaire
      setNewReview("");
      setRating(5);
    } catch (err) {
      alert("Erreur lors de l'envoi de l'avis");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Petit helper pour afficher les étoiles en texte (★ ★ ★ ☆ ☆)
  const renderStars = (count: number) => {
    return "★".repeat(count) + "☆".repeat(5 - count);
  };

  return (
    <div className={styles.container}>
      {/* Formulaire réservé aux connectés */}
      {user ? (
        <form onSubmit={handleSubmit} className={styles.form}>
          <h4 style={{marginBottom: '0.5rem'}}>Laissez votre avis</h4>
          
          {/* Étoiles interactives */}
          <div className={styles.starRating}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`${styles.starBtn} ${star <= rating ? styles.filled : ''}`}
                onClick={() => setRating(star)}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            className={styles.textarea}
            placeholder="Votre expérience (bugs, rapidité, suggestions...)"
            value={newReview}
            onChange={(e) => setNewReview(e.target.value)}
            disabled={loading}
          />

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Envoi..." : "Publier"}
          </button>
        </form>
      ) : (
        <p style={{marginBottom:'2rem', fontStyle:'italic'}}>Connectez-vous pour donner votre avis.</p>
      )}

      {/* Liste des avis existants */}
      <h3 style={{marginBottom:'1rem', fontSize:'1.2rem'}}>Derniers avis</h3>
      <div className={styles.reviewList}>
        {reviews.length === 0 && <p>Aucun avis pour le moment.</p>}
        {reviews.map((r) => (
          <div key={r.id} className={styles.review}>
            <div className={styles.header}>
              <span className={styles.author}>{r.auteur || "Utilisateur"}</span>
              <span className={styles.starsDisplay}>{renderStars(r.note)}</span>
            </div>
            <p style={{marginBottom:'0.5rem', lineHeight:'1.5'}}>{r.contenu}</p>
            <div className={styles.date}>
              {new Date(r.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}