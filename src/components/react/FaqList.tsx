import { useState } from 'react';
import type { Faq } from '@/site/faqs';

/** The accordion on the "Acerca de" page. */
export default function FaqList({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<number | null>(null);

  const toggle = (i: number) => {
    const isOpen = open === i;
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
              aria-controls={`faq-a-${i}`}
              onClick={() => toggle(i)}
            >
              <span className="faq__q-text">{f.q}</span>
              <span className="faq__icon" data-open={isOpen} aria-hidden="true">
                <span className="faq__icon-h" />
                <span className="faq__icon-v" />
              </span>
            </button>
            {/* Every answer is in the HTML (search engines read it); closed
                ones are hidden, not left out. */}
            <div className="faq__a" id={`faq-a-${i}`} hidden={!isOpen}>
              {f.a.map((line, k) => (
                <p key={k}>{line}</p>
              ))}
            </div>
          </div>
        );
      })}
      <div className="faq__item" />
    </div>
  );
}
