"use client";
import { useState, useEffect } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import styles from "./CommentSection.module.css";

interface Comment {
  id: number;
  contenu: string;
  created_at?: string;
  utilisateur_id: number;
  signalement_id: number | null;
}

interface Props {
  signalementId?: number; // Optionnel
}

export default function CommentSection({ signalementId }: Props) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);

  // Textes dynamiques selon le contexte
  const contextTitle = signalementId 
    ? "💬 Suivi & Réponse des forces de l'ordre" 
    : "⭐ Votre avis sur le système";
    
  const placeholderText = signalementId
    ? "Que pensez-vous de la prise en charge de ce signalement ?"
    : "Avez-vous rencontré des problèmes techniques ? Une suggestion pour améliorer l'application ?";

  const emptyText = signalementId
    ? "Aucune interaction pour le moment."
    : "Aucun avis système pour l'instant. Soyez le premier !";

  useEffect(() => {
    api.get("/commentaires").then((res) => {
      // Filtrage : Si on a un ID, on prend ceux liés. Sinon, on prend ceux sans ID (avis système)
      const filtered = res.data.filter((c: Comment) => 
        signalementId 
          ? c.signalement_id === signalementId 
          : c.signalement_id === null
      );
      setComments(filtered);
    });
  }, [signalementId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    setLoading(true);
    try {
      const { data } = await api.post("/commentaires", {
        utilisateur_id: user.id,
        signalement_id: signalementId || null, 
        contenu: newComment,
        rapport_id: null
      });

      setComments([data, ...comments]);
      setNewComment("");
    } catch (err) {
      alert("Erreur lors de l'envoi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{contextTitle}</h3>

      {/* Formulaire d'ajout */}
      {user && (
        <form onSubmit={handleSubmit} className={styles.form}>
          <textarea
            className={styles.textarea}
            placeholder={placeholderText}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            disabled={loading}
          />
          <div className={styles.actions}>
            <button type="submit" className="btn btn-primary" disabled={loading || !newComment.trim()}>
              {loading ? "Envoi..." : "Envoyer mon avis"}
            </button>
          </div>
        </form>
      )}

      {/* Liste des avis */}
      <div className={styles.list}>
        {comments.length === 0 && (
          <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', padding: '1rem', textAlign: 'center' }}>
            {emptyText}
          </p>
        )}
        {comments.map((c) => (
          <div key={c.id} className={styles.comment}>
            <div className={styles.commentHeader}>
              <span className={styles.author}>
                {c.utilisateur_id === user?.id ? "Vous" : `Utilisateur #${c.utilisateur_id}`}
              </span>
              <span>{c.created_at ? new Date(c.created_at).toLocaleDateString() : ""}</span>
            </div>
            <p className={styles.body}>{c.contenu}</p>
          </div>
        ))}
      </div>
    </div>
  );
}