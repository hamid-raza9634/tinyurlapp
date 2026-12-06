import "./globals.css";

export const metadata = {
  title: "Linkora — Link management, simplified",
  description: "Create short links, manage your URLs, and track clicks with Linkora.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
