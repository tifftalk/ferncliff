'use client';
import { useEffect, useRef, useState } from 'react';

// Name field with a styled, filterable list underneath. Type to narrow it down, or pick with the mouse or arrow keys.
export default function NamePicker({ id, names, value, onChange }: { id: string; names: string[]; value: string; onChange: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = value.trim().toLowerCase();
  const exact = names.some((n) => n.toLowerCase() === typed);
  // Once a full name is in the field, show everyone again so it is easy to switch.
  const shown = exact || !typed ? names : names.filter((n) => n.toLowerCase().includes(typed));

  useEffect(() => {
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);
  useEffect(() => { if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' }); }, [open, active]);

  const pick = (name: string) => { onChange(name); setOpen(false); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => (shown.length ? (a + step + shown.length) % shown.length : 0));
    } else if (e.key === 'Enter' && open && shown[active]) { e.preventDefault(); pick(shown[active]); }
    else if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); }
  };

  return (
    <div className="combo" ref={box}>
      <input id={id} className="field" role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
        aria-activedescendant={open && shown[active] ? `${id}-opt-${active}` : undefined}
        autoComplete="off" placeholder="Start typing your name" value={value}
        onChange={(e) => { onChange(e.target.value); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKey}
        onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false); }} />
      <svg className="caret" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      {open && (
        <ul className="options" id={`${id}-list`} role="listbox" ref={list}>
          {shown.length === 0 && <li className="none">No one by that name. Ask Andy or Kristin to add you.</li>}
          {shown.map((n, i) => (
            <li key={n} id={`${id}-opt-${i}`} role="option" aria-selected={n.toLowerCase() === typed} className={i === active ? 'active' : undefined}
              onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); pick(n); }}>
              <span>{n}</span>
              {n.toLowerCase() === typed && <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
