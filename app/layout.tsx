import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Encontrá tu aroma Velamia",
  description: "Descubrí qué aroma y producto Velamia transforma mejor tu espacio, tu intención y tu estilo.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "Encontrá el aroma que transforma tu espacio",
    description: "Respondé cinco preguntas y descubrí tu ritual aromático Velamia.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Encontrá tu aroma Velamia" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Encontrá tu aroma Velamia",
    description: "Cinco preguntas. Un aroma muy tuyo.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
