import { useState } from 'react';
import { loadPrefs } from '@/lib/prefs';
import { blip } from '@/lib/sound';
import type { Faq } from '@/lib/types';

/** The accordion on the "Acerca de" page. */
export default function FaqList({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<number | null>(null);

  const toggle = (i: number) => {
    const isOpen = open === i;
    blip(isOpen ? 470 : 640, 0.05, loadPrefs().sound);
    setOpen(isOpen ? null : i);
  };

  return (
    <div className="faq">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div className="faq__item" key={i}>
            <button
              className="faq__q"
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggle(i)}
            >
              <span className="faq__q-text">{f.q}</span>
              <span className="faq__icon" data-open={isOpen} aria-hidden="true">
                <span className="faq__icon-h" />
                <span className="faq__icon-v" />
              </span>
            </button>
            {isOpen && (
              <div className="faq__a">
                {f.a.map((line, k) => (
                  <p key={k}>{line}</p>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div className="faq__item" />
    </div>
  );
}
