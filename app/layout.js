import './globals.css';
import Nav from './nav';

export const metadata = { title: 'DoubtCircle', description: 'Peer-to-peer doubt solving' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  );
}
