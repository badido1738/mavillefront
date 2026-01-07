// src/components/Notifications.tsx
"use client";
import { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import styles from "./Notifications.module.css";

interface Notification {
  id: number;
  message: string;
  lue: boolean;
  created_at?: string;
}

export default function Notifications() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Charger les notifications
  const fetchNotifs = async () => {
    if (user) {
      try {
        const { data } = await api.get(`/notifications/${user.id}`);
        // On trie par ID décroissant (les plus récentes en haut)
        setNotifs(data.sort((a: Notification, b: Notification) => b.id - a.id));
      } catch (err) {
        console.error("Erreur notifs", err);
      }
    }
  };

  useEffect(() => {
    fetchNotifs();
    // Optionnel : Polling toutes les 30 secondes pour voir les nouvelles notifs
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Fermer le menu si on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Marquer comme lu
  const markAsRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}`, {});
      setNotifs(prev => prev.map(n => n.id === id ? { ...n, lue: true } : n));
    } catch (err) { console.error(err); }
  };

  // Supprimer
  const deleteNotif = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Empêche de déclencher le clic parent
    try {
      await api.delete(`/notifications/${id}`);
      setNotifs(prev => prev.filter(n => n.id !== id));
    } catch (err) { console.error(err); }
  };

  const unreadCount = notifs.filter(n => !n.lue).length;

  if (!user) return null;

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button className={styles.bellBtn} onClick={() => setIsOpen(!isOpen)}>
        🔔
        {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <span>Notifications</span>
            <button className={styles.closeBtn} onClick={() => setIsOpen(false)}>×</button>
          </div>
          
          <div className={styles.list}>
            {notifs.length === 0 ? (
              <div className={styles.empty}>Rien à signaler ✅</div>
            ) : (
              notifs.map(n => (
                <div 
                  key={n.id} 
                  className={`${styles.item} ${!n.lue ? styles.itemUnread : ''}`}
                  onClick={() => !n.lue && markAsRead(n.id)}
                >
                  <div className={styles.message}>
                    {!n.lue && <span className={styles.dot}></span>}
                    {n.message}
                  </div>
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <span className={styles.date}>
                      {n.created_at ? new Date(n.created_at).toLocaleDateString() : ''}
                    </span>
                    <button className={styles.deleteBtn} onClick={(e) => deleteNotif(e, n.id)}>
                      Supprimer
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}