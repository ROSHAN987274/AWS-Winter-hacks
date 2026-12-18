import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function Accordion({ items = [], defaultOpenId = null, className = '' }) {
  const [openId, setOpenId] = useState(defaultOpenId);

  return (
    <div className={`divide-y divide-ink-200 rounded-card border border-ink-200 bg-white shadow-soft ${className}`}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-16 font-semibold text-ink-900 hover:bg-paper"
            >
              <span>{item.title}</span>
              <ChevronDown
                size={18}
                strokeWidth={1.75}
                className={`shrink-0 text-ink-500 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="border-t border-ink-100 bg-paper px-5 py-4 text-16 text-ink-700">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
