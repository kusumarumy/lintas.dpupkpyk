import Header from '@/components/Header';
import HomeContent from './HomeContent';
import './legacy-home.css';

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="page-shell">
        <HomeContent />
      </main>
    </>
  );
}
