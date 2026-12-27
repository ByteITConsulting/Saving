import './globals.css';
export const metadata = { title: 'Economia nas compras online' };
export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&display=swap" /></head>
      <body>{children}</body>
    </html>
  );
}
