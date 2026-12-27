import './globals.css';

export const metadata = {
  metadataBase: new URL('https://byteitconsulting.github.io/Saving'),
  title: {
    default: 'Saving | Economia nas compras online',
    template: '%s | Saving',
  },
  description: 'Compare preços de supermercado e internet, organize suas compras e acompanhe sua economia.',
  keywords: ['economia nas compras', 'comparar preços', 'preços de supermercado', 'compras online', 'controle de gastos'],
  authors: [{ name: 'ByteIT Consulting' }],
  creator: 'ByteIT Consulting',
  publisher: 'ByteIT Consulting',
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: '/',
    siteName: 'Saving',
    title: 'Saving | Economia nas compras online',
    description: 'Compare preços de supermercado e internet e acompanhe quanto você economiza.',
  },
  twitter: {
    card: 'summary',
    title: 'Saving | Economia nas compras online',
    description: 'Compare preços e acompanhe sua economia nas compras.',
  },
};

export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
