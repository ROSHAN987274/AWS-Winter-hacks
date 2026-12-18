import { useEffect, useRef, useState } from 'react';
import { locationService } from '../../services/locationService';
import { CATEGORY_MAP, PRIORITY_MAP } from '../../utils/constants';
import { formatCoordinates } from '../../utils/formatters';

const PRIORITY_HEX = {
  CRITICAL: '#D7263D',
  HIGH: '#E8751A',
  MEDIUM: '#E5B80B',
  NORMAL: '#2F8F5B',
};

export function EmergencyMap({
  coordinates = null,
  locality = '',
  address = '',
  category = 'OTHER',
  priority = 'NORMAL',
  volunteerLocation = null,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [mapLoadError, setMapLoadError] = useState(false);

  const hasCoords =
    coordinates &&
    typeof coordinates.lat === 'number' &&
    typeof coordinates.lng === 'number';

  const styleUrl = locationService.buildMapStyleUrl();
  const canRenderLiveMap = Boolean(styleUrl && hasCoords && !mapLoadError);

  const catInfo = CATEGORY_MAP[category];
  const prioInfo = PRIORITY_MAP[priority];
  const shortCode = (catInfo?.shortLabel || category).slice(0, 3).toUpperCase();
  const priorityColor = PRIORITY_HEX[priority] || PRIORITY_HEX.NORMAL;

  useEffect(() => {
    if (!canRenderLiveMap || !mapContainerRef.current) return undefined;

    let cancelled = false;

    async function initMap() {
      try {
        const maplibregl = (await import('maplibre-gl')).default;
        await import('maplibre-gl/dist/maplibre-gl.css');
        if (cancelled || !mapContainerRef.current) return;

        const map = new maplibregl.Map({
          container: mapContainerRef.current,
          style: styleUrl,
          center: [coordinates.lng, coordinates.lat],
          zoom: 14,
        });

        mapInstanceRef.current = map;
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

        // Custom square ResQLink triage marker (category code + priority bar, never default blue pin)
        const markerEl = document.createElement('div');
        markerEl.style.width = '34px';
        markerEl.style.height = '26px';
        markerEl.style.backgroundColor = '#0B1B2E';
        markerEl.style.color = '#FFFFFF';
        markerEl.style.border = '2px solid #FFFFFF';
        markerEl.style.borderLeft = `5px solid ${priorityColor}`;
        markerEl.style.borderRadius = '3px';
        markerEl.style.fontFamily = 'IBM Plex Mono, monospace';
        markerEl.style.fontSize = '11px';
        markerEl.style.fontWeight = '600';
        markerEl.style.display = 'flex';
        markerEl.style.alignItems = 'center';
        markerEl.style.justifyContent = 'center';
        markerEl.style.cursor = 'pointer';
        markerEl.textContent = shortCode;

        const popupEl = document.createElement('div');
        popupEl.style.fontFamily = 'IBM Plex Sans, sans-serif';
        popupEl.style.fontSize = '13px';
        popupEl.style.color = '#162436';
        const titleEl = document.createElement('strong');
        titleEl.textContent = catInfo?.label || category;
        const locEl = document.createElement('div');
        locEl.textContent = locality || address || 'Reported location';
        popupEl.appendChild(titleEl);
        popupEl.appendChild(locEl);

        const popup = new maplibregl.Popup({ offset: 18 }).setDOMContent(popupEl);

        new maplibregl.Marker({ element: markerEl })
          .setLngLat([coordinates.lng, coordinates.lat])
          .setPopup(popup)
          .addTo(map);

        if (
          volunteerLocation &&
          typeof volunteerLocation.lat === 'number' &&
          typeof volunteerLocation.lng === 'number'
        ) {
          const volEl = document.createElement('div');
          volEl.className = 'rounded-full';
          volEl.style.width = '20px';
          volEl.style.height = '20px';
          volEl.style.backgroundColor = '#2F8F5B';
          volEl.style.border = '2px solid #FFFFFF';
          volEl.style.color = '#FFFFFF';
          volEl.style.fontFamily = 'IBM Plex Mono, monospace';
          volEl.style.fontSize = '10px';
          volEl.style.display = 'flex';
          volEl.style.alignItems = 'center';
          volEl.style.justifyContent = 'center';
          volEl.textContent = 'V';

          new maplibregl.Marker({ element: volEl })
            .setLngLat([volunteerLocation.lng, volunteerLocation.lat])
            .addTo(map);
        }

        map.on('error', () => {
          if (!cancelled) setMapLoadError(true);
        });
      } catch {
        if (!cancelled) setMapLoadError(true);
      }
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [
    address,
    canRenderLiveMap,
    catInfo?.label,
    category,
    coordinates?.lat,
    coordinates?.lng,
    locality,
    priorityColor,
    shortCode,
    styleUrl,
    volunteerLocation,
  ]);

  const externalMapUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${coordinates.lat}&mlon=${coordinates.lng}#map=16/${coordinates.lat}/${coordinates.lng}`
    : locality || address
      ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${address || locality}, Chennai`)}`
      : null;

  return (
    <section
      aria-label="Incident location map"
      className="rounded border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-paper-200 px-4 py-2.5">
        <h2 className="font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
          Reported location
        </h2>
        <span className="font-mono text-14 text-text-secondary">
          {canRenderLiveMap ? 'Amazon Location map' : 'Coordinate fallback view'}
        </span>
      </div>

      <div className="border-b border-border bg-paper p-4">
        {canRenderLiveMap ? (
          <div
            ref={mapContainerRef}
            data-testid="maplibre-container"
            className="h-56 w-full overflow-hidden rounded border border-border bg-surface"
          />
        ) : (
          <div className="relative h-44 w-full overflow-hidden rounded border border-border bg-surface">
            <svg
              viewBox="0 0 320 160"
              className="h-full w-full"
              role="img"
              aria-label={`Location marker for ${catInfo?.label || category} in ${locality || 'Chennai'}`}
            >
              <line x1="0" y1="40" x2="320" y2="40" stroke="#E6E3DA" strokeWidth="1" />
              <line x1="0" y1="80" x2="320" y2="80" stroke="#CEC9BC" strokeWidth="1" />
              <line x1="0" y1="120" x2="320" y2="120" stroke="#E6E3DA" strokeWidth="1" />
              <line x1="80" y1="0" x2="80" y2="160" stroke="#E6E3DA" strokeWidth="1" />
              <line x1="160" y1="0" x2="160" y2="160" stroke="#CEC9BC" strokeWidth="1" />
              <line x1="240" y1="0" x2="240" y2="160" stroke="#E6E3DA" strokeWidth="1" />

              <rect
                x="146"
                y="66"
                width="28"
                height="28"
                fill="#0B1B2E"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <rect x="146" y="66" width="5" height="28" fill={priorityColor} />
              <text
                x="162"
                y="84"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                {shortCode}
              </text>

              {volunteerLocation &&
                typeof volunteerLocation.lat === 'number' &&
                typeof volunteerLocation.lng === 'number' && (
                  <g>
                    <circle
                      cx="228"
                      cy="54"
                      r="10"
                      fill="#2F8F5B"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="rounded-full"
                    />
                    <text
                      x="228"
                      y="57"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="8"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      V
                    </text>
                  </g>
                )}
            </svg>
          </div>
        )}
      </div>

      <dl className="divide-y divide-border px-4 text-14">
        <div className="flex flex-wrap justify-between gap-2 py-2.5">
          <dt className="text-text-secondary">Coordinates</dt>
          <dd className="font-mono font-semibold text-ink-900 tabular-nums">
            {hasCoords
              ? formatCoordinates(coordinates.lat, coordinates.lng)
              : 'Not captured'}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2 py-2.5">
          <dt className="text-text-secondary">Priority marker</dt>
          <dd className="font-mono font-semibold text-ink-900">
            {prioInfo ? prioInfo.label : priority} ({catInfo ? catInfo.shortLabel : category})
          </dd>
        </div>
        <div className="py-2.5">
          <dt className="text-text-secondary">Address / Locality</dt>
          <dd className="mt-0.5 text-text-primary">
            {address || locality || 'Address not specified'}
          </dd>
        </div>
      </dl>

      {externalMapUrl && (
        <div className="border-t border-border bg-surface-muted px-4 py-3">
          <a
            href={externalMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center rounded border border-border-input bg-surface px-3 py-1.5 text-14 font-medium text-ink-900 hover:bg-paper-200"
          >
            Open coordinates in external map
          </a>
        </div>
      )}
    </section>
  );
}
