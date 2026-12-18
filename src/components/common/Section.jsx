const BAND_CLASSES = {
  paper: 'bg-paper text-ink-900',
  white: 'bg-white text-ink-900 border-y border-ink-200',
  sand: 'bg-sand text-ink-900 border-y border-ink-200',
  navy: 'bg-ink-900 text-white',
};

export function Section({
  id,
  band = 'paper',
  overline,
  heading,
  subtext,
  headerAction = null,
  headerAlign = 'left',
  children,
  className = '',
  containerClassName = '',
}) {
  const isDark = band === 'navy';

  return (
    <section
      id={id}
      className={`py-14 md:py-24 ${BAND_CLASSES[band] || BAND_CLASSES.paper} ${className}`}
    >
      <div className={`mx-auto max-w-site px-4 sm:px-6 lg:px-8 ${containerClassName}`}>
        {(overline || heading || subtext) && (
          <div
            className={[
              'mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
              headerAlign === 'center' ? 'md:flex-col md:items-center md:text-center' : '',
            ].join(' ')}
          >
            <div className={headerAlign === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
              {overline && (
                <p
                  className={`font-mono text-14 font-semibold uppercase tracking-wider ${
                    isDark ? 'text-teal-tint' : 'text-teal-text'
                  }`}
                >
                  {overline}
                </p>
              )}
              {heading && (
                <h2
                  className={`mt-2 font-heading text-28 md:text-40 font-extrabold leading-tight ${
                    isDark ? 'text-white' : 'text-ink-900'
                  }`}
                >
                  {heading}
                </h2>
              )}
              {subtext && (
                <p
                  className={`mt-3 text-16 md:text-18 leading-relaxed ${
                    isDark ? 'text-paper' : 'text-ink-700'
                  }`}
                >
                  {subtext}
                </p>
              )}
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
