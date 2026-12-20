import fs from 'fs';
import path from 'path';
import Header from '@/components/Header';
import Gallery from '@/components/Gallery';
import Booking from '@/components/Booking';
import { FAMILY } from '@/lib/family';

// Every image in public/photos shows in the gallery, in filename order.
function photos() {
  try {
    return fs.readdirSync(path.join(process.cwd(), 'public', 'photos'))
      .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((f) => `/photos/${encodeURIComponent(f)}`);
  } catch { return []; }
}

export default function Home() {
  return (
    <>
      <Header />
      <main className="main">
        <section className="stack" style={{ gap: 20 }}>
          <div className="stack" style={{ gap: 8 }}>
            <h1>The Ferncliff house</h1>
            <p className="muted" style={{ fontSize: 17 }}>Family only. Pick your days below. It costs nothing.</p>
          </div>
          <Gallery photos={photos()} />
        </section>
        <Booking family={FAMILY} />
      </main>
    </>
  );
}
