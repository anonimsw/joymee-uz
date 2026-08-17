import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Listing } from '../../types';
import { formatPrice } from '../../lib/utils';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface ListingMapProps {
  listings: Listing[];
  center?: [number, number];
  zoom?: number;
}

export const ListingMap: React.FC<ListingMapProps> = ({ 
  listings, 
  center = [41.2995, 69.2401], // Tashkent center
  zoom = 12 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current).setView(center as L.LatLngExpression, zoom);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView(center as L.LatLngExpression, zoom);
    }

    const map = mapInstanceRef.current;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Add markers for listings
    listings.forEach((listing) => {
      if (!listing.lat || !listing.lng) return;

      const priceText = formatPrice(listing.price, listing.currency);
      const isVip = listing.isVip;

      const customHtml = `
        <div class="px-2.5 py-1 rounded-full shadow-lg font-bold text-xs flex items-center gap-1 border border-white cursor-pointer transition-transform hover:scale-110 ${
          isVip 
            ? 'bg-amber-500 text-white ring-2 ring-amber-300' 
            : 'bg-blue-600 text-white'
        }">
          <span>${priceText}</span>
        </div>
      `;

      const customIcon = L.divIcon({
        html: customHtml,
        className: 'custom-price-marker',
        iconSize: [80, 30],
        iconAnchor: [40, 15],
      });

      const photoUrl = listing.photos?.[0]?.url || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=400';

      const popupContent = `
        <div style="width: 220px; font-family: system-ui, -apple-system, sans-serif;">
          <img src="${photoUrl}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 12px; margin-bottom: 8px;" />
          <div style="font-weight: 800; font-size: 16px; color: #0f172a;">${priceText}</div>
          <div style="font-weight: 600; font-size: 13px; color: #1e293b; margin-top: 2px;">${listing.title}</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 4px;">📍 ${listing.district}</div>
          <div style="margin-top: 10px;">
            <a href="/listing/${listing.id}" style="display: block; text-align: center; background: #2563eb; color: white; padding: 6px 12px; border-radius: 8px; text-decoration: none; font-size: 12px; font-weight: 600;">
              Смотреть объявление
            </a>
          </div>
        </div>
      `;

      const marker = L.marker([listing.lat, listing.lng], { icon: customIcon }).addTo(map);
      marker.bindPopup(popupContent);
    });

    return () => {
      // Keep map initialized
    };
  }, [listings, center, zoom]);

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-2xl overflow-hidden shadow-md border border-slate-200">
      <div ref={mapContainerRef} className="w-full h-full z-10" />
    </div>
  );
};
