import { useId, useRef, useState } from 'react';

export function Tabs({
  items = [],
  activeId: controlledId,
  onChange,
  label = 'Section tabs',
  className = '',
}) {
  const baseId = useId();
  const [uncontrolledId, setUncontrolledId] = useState(items[0]?.id || '');
  const activeId = controlledId ?? uncontrolledId;
  const tabRefs = useRef([]);
  const touchStartX = useRef(null);

  const currentIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );
  const currentItem = items[currentIndex] || items[0];

  const selectIndex = (idx) => {
    const next = items[idx];
    if (!next) return;
    if (controlledId === undefined) {
      setUncontrolledId(next.id);
    }
    onChange?.(next.id);
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIdx = (idx + 1) % items.length;
      selectIndex(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIdx = (idx - 1 + items.length) % items.length;
      selectIndex(prevIdx);
      tabRefs.current[prevIdx]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectIndex(0);
      tabRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      selectIndex(items.length - 1);
      tabRefs.current[items.length - 1]?.focus();
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || items.length < 2) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0 && currentIndex < items.length - 1) {
      selectIndex(currentIndex + 1);
    } else if (delta > 0 && currentIndex > 0) {
      selectIndex(currentIndex - 1);
    }
  };

  if (!items.length) return null;

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        className="flex flex-wrap gap-2 rounded-pill border border-ink-200 bg-sand p-1.5"
      >
        {items.map((item, idx) => {
          const isSelected = item.id === currentItem?.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectIndex(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={[
                'min-h-[44px] flex-1 whitespace-nowrap rounded-pill px-4 py-2 text-16 font-semibold transition-colors duration-150',
                isSelected
                  ? 'bg-ink-900 text-white shadow-soft'
                  : 'text-ink-700 hover:bg-white hover:text-ink-900',
              ].join(' ')}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {currentItem && (
        <div
          key={currentItem.id}
          id={`${baseId}-panel-${currentItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${currentItem.id}`}
          tabIndex={0}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="anim-tab-panel mt-6"
        >
          {currentItem.content}
        </div>
      )}
    </div>
  );
}
