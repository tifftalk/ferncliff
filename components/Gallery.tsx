'use client';
import { useRef, useState } from 'react';

const Chevron = ({ d }: { d: string }) => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export default function Gallery({ photos }: { photos: string[] }) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  if (photos.length === 0) {
    return <div className="gallery"><div className="slide empty muted">Photos go here. Add image files to the public/photos folder.</div></div>;
  }
  const go = (dir: number) => {
    const el = strip.current; if (!el) return;
    const i = Math.max(0, Math.min(photos.length - 1, Math.round(el.scrollLeft / el.clientWidth) + dir));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: calm ? 'auto' : 'smooth' });
  };
  const onScroll = () => { const el = strip.current; if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth)); };
  return (
    <div className="gallery">
      <div className="strip" ref={strip} onScroll={onScroll}>
        {photos.map((src, i) => (
          <div className="slide" key={src}><img src={src} alt={`House photo ${i + 1} of ${photos.length}`} loading={i === 0 ? 'eager' : 'lazy'} /></div>
        ))}
      </div>
      {photos.length > 1 && <>
        <button className="arrow prev" aria-label="Previous photo" onClick={() => go(-1)}><Chevron d="M15 5l-7 7 7 7" /></button>
        <button className="arrow next" aria-label="Next photo" onClick={() => go(1)}><Chevron d="M9 5l7 7-7 7" /></button>
        <div className="count">{index + 1} / {photos.length}</div>
      </>}
    </div>
  );
}
