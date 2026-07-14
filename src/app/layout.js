import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "vjit | B.Tech Engineering Study Resources & Placement Prep",
  description: "Discover, share, and rely on hand-written class notes, programming guides, and peer company placement interview timelines for CSE, ECE, EEE branches at VJIT.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <div className="app-container">
            <Navbar />
            <main className="main-content">
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

