// src/app/dashboard/users/page.tsx
"use client";
import { useEffect, useState } from "react";
import api, { User } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import styles from "./users.module.css";

// Interface étendue pour inclure la date si elle n'est pas dans api.ts
interface FullUser extends User {
  created_at: string;
}

export default function UsersList() {
  const { user } = useAuth();
  const [users, setUsers] = useState<FullUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get("/users");
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cet utilisateur ? Cette action est irréversible.")) return;
    
    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (err) {
      alert("Erreur lors de la suppression");
    }
  };

  if (!user || user.role !== 'agent') return <div style={{padding:'2rem'}}>Accès interdit ⛔</div>;
  if (loading) return <div style={{textAlign:'center', marginTop:'2rem'}}>Chargement...</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <Link href="/dashboard" style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>← Retour Dashboard</Link>
          <h1 style={{marginTop: '0.5rem'}}>Gestion des Utilisateurs</h1>
        </div>
        <div style={{background: '#eff6ff', padding: '0.5rem 1rem', borderRadius: '8px', color: 'var(--primary)', fontWeight: 'bold'}}>
          Total : {users.length}
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Inscrit le</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>#{u.id}</td>
                <td style={{fontWeight: 500}}>{u.nom}</td>
                <td>{u.email}</td>
                <td>
                  <span className={`${styles.roleBadge} ${u.role === 'agent' ? styles.agent : styles.citoyen}`}>
                    {u.role}
                  </span>
                </td>
                <td style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
                  {new Date(u.created_at).toLocaleDateString()}
                </td>
                <td>
                  {u.id !== user.id && ( // On empêche de se supprimer soi-même
                    <button className={styles.deleteBtn} onClick={() => handleDelete(u.id)}>
                      Supprimer
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}