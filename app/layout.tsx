import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PublicAnalytics from "@/components/PublicAnalytics";
import "./league.css";

export const metadata: Metadata = {
  title: "PMFL · Panama Major Football League",
  description:
    "Official home of the Panama Major Football League (PMFL). Teams, stats, schedule, highlights and more — sanctioned by the AFFP.",
  metadataBase: new URL("https://www.pmfl.com.pa"),
  openGraph: {
    title: "PMFL · Panama Major Football League",
    description: "Panama's premier American football league.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // El HTML se sirve en claro, la apariencia por defecto. Si el
    // visitante eligió la oscura, el script de abajo se la aplica antes
    // de pintar.
    <html lang="es">
      <head>
        {/*
          Va aquí y no en un useEffect a propósito: en <head> se ejecuta
          antes del primer pintado, así que no hay parpadeo claro para
          quien tiene elegida la apariencia oscura. Es un script mínimo y
          sin dependencias por eso mismo.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('pmfl-tema')==='oscuro'){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a className="skip" href="#contenido">Saltar al contenido</a>
        <Navbar />
        <main id="contenido" className="min-h-[calc(100vh-200px)]">{children}</main>
        <Footer />
        {process.env.VERCEL_ENV === "production" && process.env.PMFL_ANALYTICS_COLLECTION === "1" && <PublicAnalytics />}
      </body>
    </html>
  );
}
