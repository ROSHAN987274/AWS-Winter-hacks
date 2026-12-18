import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { PhoneCall } from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import { HELPLINES } from '../utils/constants';
import { useTranslation } from '../hooks/useTranslation';

const HelplineContext = createContext({
  requestCall: () => {},
});

export function HelplineProvider({ children }) {
  const { t } = useTranslation();
  const [selectedLine, setSelectedLine] = useState(null);

  const requestCall = useCallback((number) => {
    const clean = String(number || '112').trim();
    const match = HELPLINES.find((h) => h.number === clean) || {
      number: clean,
      label: 'Emergency Helpline',
    };
    setSelectedLine(match);
  }, []);

  const closePrompt = useCallback(() => {
    setSelectedLine(null);
  }, []);

  const value = useMemo(() => ({ requestCall }), [requestCall]);

  return (
    <HelplineContext.Provider value={value}>
      {children}

      <Modal
        isOpen={Boolean(selectedLine)}
        onClose={closePrompt}
        title={selectedLine ? `Call ${selectedLine.number} now?` : 'Call emergency helpline'}
        footer={
          selectedLine && (
            <>
              <Button variant="outline" size="md" onClick={closePrompt}>
                Cancel
              </Button>
              <a
                href={`tel:${selectedLine.number}`}
                onClick={closePrompt}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-control border-2 border-ink-900 bg-rescue-red px-5 py-2.5 text-16 font-bold text-white shadow-hard no-underline hover:bg-rescue-red-hover"
              >
                <PhoneCall size={18} strokeWidth={2} aria-hidden="true" />
                <span>Dial {selectedLine.number}</span>
              </a>
            </>
          )
        }
      >
        {selectedLine && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-control border-2 border-ink-900 bg-rescue-red-tint p-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border-2 border-ink-900 bg-rescue-red font-mono text-18 font-bold text-white tabular-nums">
                {selectedLine.number}
              </span>
              <div>
                <p className="font-heading text-18 font-extrabold text-ink-900">
                  {t(`helpline.${selectedLine.number}`, selectedLine.label)}
                </p>
                <p className="text-14 font-medium text-ink-700">
                  Opens your device dialer to connect immediately.
                </p>
              </div>
            </div>
            <p className="text-14 text-ink-700">
              Use statutory helplines directly for immediate danger to life, fire or medical emergencies.
            </p>
          </div>
        )}
      </Modal>
    </HelplineContext.Provider>
  );
}

export function useHelplineCall() {
  return useContext(HelplineContext);
}
