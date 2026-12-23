import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface PropertyMapProps {
  latitude?: number | null;
  longitude?: number | null;
  title: string;
  locality: string;
  city: string;
}

const VIJAYAWADA_FALLBACK: [number, number] = [16.5062, 80.648];

export function PropertyMap({
  latitude,
  longitude,
  title,
  locality,
  city,
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const hasExactCoords =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  const lat = hasExactCoords ? latitude : VIJAYAWADA_FALLBACK[0];
  const lng = hasExactCoords ? longitude : VIJAYAWADA_FALLBACK[1];

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: hasExactCoords ? 15 : 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const markerIcon = L.divIcon({
      className: 'estatehub-map-pin',
      html: '<div style="width:18px;height:18px;border-radius:9999px;background:#0f8b6d;border:3px solid #0e1a2b;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    L.marker([lat, lng], { icon: markerIcon })
      .addTo(map)
      .bindPopup(`<strong>${title}</strong><br/>${locality}, ${city}`)
      .openPopup();

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, hasExactCoords, title, locality, city]);

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        aria-label={`Map showing ${locality}, ${city}`}
        className="h-72 w-full overflow-hidden rounded-xl border border-[#e3e8f0] bg-slate-100"
      />
      <p className="text-xs text-[#64748b]">
        {hasExactCoords
          ? `Approximate locality marker around ${locality}, ${city} (${lat.toFixed(4)}, ${lng.toFixed(4)}).`
          : `Showing general ${city} locality area. Exact residential address is shared only upon verified visit confirmation.`}
      </p>
    </div>
  );
}
