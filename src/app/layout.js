import Providers from '@/components/Providers';
import './globals.css';

export const metadata = {
  title: "Addict'Link",
  description:
    "Plateforme nationale de coordination des soins en addictologie au Cameroun",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}