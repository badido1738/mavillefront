// src/components/Map.tsx
"use client";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Signalement } from "@/lib/api";

// --- Fix pour les icônes Leaflet qui disparaissent en Next.js ---
// Sans ça, les marqueurs sont invisibles
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface MapProps {
  signalements?: Signalement[];
  onLocationSelect?: (lat: number, lng: number) => void;
  interactive?: boolean;
}

// Composant interne pour détecter le clic sur la carte (mode création)
function LocationMarker({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function Map({ signalements = [], onLocationSelect, interactive }: MapProps) {
  return (
    <MapContainer 
      center={[48.8566, 2.3522]} // Centre par défaut (Paris), tu peux changer
      zoom={13} 
      style={{ height: "100%", width: "100%", borderRadius: "var(--radius)" }}
    >
      <TileLayer 
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
      />
      
      {/* Affichage des signalements existants */}
      {signalements.map((s) => {
        // 🛡️ SÉCURITÉ : Si les coordonnées sont mal chargées (undefined), on ignore ce marqueur
        // Cela évite le crash "Invalid LatLng object"
        if (!s.latitude || !s.longitude) return null;

        return (
          <Marker key={s.id} position={[s.latitude, s.longitude]}>
            <Popup>
              <strong>{s.type_infraction}</strong><br />
              {s.description}<br />
              <span style={{ fontSize: '0.8rem', color: '#666' }}>
                Statut: {s.statut}
              </span>
            </Popup>
          </Marker>
        );
      })}

      {/* Gestion du clic pour placer un point (mode interactif) */}
      {interactive && onLocationSelect && (
        <LocationMarker onSelect={onLocationSelect} />
      )}
    </MapContainer>
  );
}