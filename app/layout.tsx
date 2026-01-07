import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export const metadata = {
  title: "CityFix - Gestion Urbaine",
  description: "Plateforme de signalement citoyen",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <AuthProvider>
          <Navbar />
          <main className="container" style={{ marginTop: "2rem" }}>
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}