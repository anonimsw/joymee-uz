import React, { useState, useRef, useEffect } from 'react';
import { 
  RotateCw, 
  Maximize2, 
  Compass, 
  ZoomIn, 
  ZoomOut, 
  Eye, 
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

interface PanoramaRoom {
  id: string;
  name: string;
  url: string;
}

interface Panorama360ViewerProps {
  listingTitle?: string;
  rooms?: PanoramaRoom[];
  className?: string;
}

const DEFAULT_PANORAMA_ROOMS: PanoramaRoom[] = [
  {
    id: 'living',
    name: 'Гостиная 360°',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=2000',
  },
  {
    id: 'kitchen',
    name: 'Кухня 360°',
    url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=2000',
  },
  {
    id: 'bedroom',
    name: 'Спальня 360°',
    url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=2000',
  },
  {
    id: 'balcony',
    name: 'Балкон с видом 360°',
    url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=2000',
  },
];

export const Panorama360Viewer: React.FC<Panorama360ViewerProps> = ({
  listingTitle = '360° Виртуальный тур',
  rooms = DEFAULT_PANORAMA_ROOMS,
  className = '',
}) => {
  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const [rotationX, setRotationX] = useState(0); // horizontal panning (0 - 360)
  const [rotationY, setRotationY] = useState(0); // vertical pitch (-40 to 40)
  const [zoom, setZoom] = useState(1);
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeRoom = rooms[activeRoomIndex] || rooms[0];

  // Auto-rotate effect
  useEffect(() => {
    if (!isAutoRotate || isDragging) return;

    const interval = setInterval(() => {
      setRotationX((prev) => (prev + 0.3) % 360);
    }, 30);

    return () => clearInterval(interval);
  }, [isAutoRotate, isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - rotationX, y: e.clientY - rotationY });
    setIsAutoRotate(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const newX = (e.clientX - dragStart.x) % 360;
    const newY = Math.max(-35, Math.min(35, e.clientY - dragStart.y));
    setRotationX(newX);
    setRotationY(newY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX - rotationX, y: e.touches[0].clientY - rotationY });
      setIsAutoRotate(false);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const newX = (e.touches[0].clientX - dragStart.x) % 360;
    const newY = Math.max(-35, Math.min(35, e.touches[0].clientY - dragStart.y));
    setRotationX(newX);
    setRotationY(newY);
  };

  return (
    <div className={`relative bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl select-none ${className}`}>
      
      {/* Top Header Controls Bar */}
      <div className="absolute top-0 inset-x-0 z-20 bg-gradient-to-b from-black/80 via-black/40 to-transparent p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-teal-500/80 backdrop-blur-md rounded-xl">
            <Sparkles className="w-4 h-4 text-white" />
          </span>
          <div>
            <h4 className="text-sm font-bold leading-none">{activeRoom.name}</h4>
            <span className="text-[11px] text-teal-300 font-medium">
              360° Виртуальный VR-тур (Тяните мышкой для обзора)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Compass direction */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-xl text-xs font-semibold">
            <Compass className="w-4 h-4 text-teal-400 transition-transform duration-75" style={{ transform: `rotate(${-rotationX}deg)` }} />
            <span>{Math.round(rotationX)}°</span>
          </div>

          <button
            onClick={() => setIsAutoRotate(!isAutoRotate)}
            className={`p-2 rounded-xl backdrop-blur-md transition-all ${
              isAutoRotate ? 'bg-teal-500 text-white shadow-lg' : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
            title="Авто-вращение 360°"
          >
            <RotateCw className={`w-4 h-4 ${isAutoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
          </button>

          <button
            onClick={() => setZoom((z) => Math.min(1.5, z + 0.15))}
            className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-xl transition-all"
            title="Увеличить"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            onClick={() => setZoom((z) => Math.max(0.8, z - 0.15))}
            className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-xl transition-all"
            title="Уменьшить"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-xl transition-all"
            title="Во весь экран"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 360 Drag Viewport Container */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        className={`relative w-full aspect-16/10 sm:aspect-16/9 overflow-hidden cursor-grab active:cursor-grabbing ${
          isFullscreen ? 'fixed inset-0 z-50 h-screen w-screen aspect-auto rounded-none' : ''
        }`}
      >
        {/* Fullscreen Close button */}
        {isFullscreen && (
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-4 right-4 z-50 p-3 bg-red-600 text-white rounded-full shadow-2xl hover:bg-red-700 transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        )}

        {/* Seamless 360 Panorama Canvas Wrapper */}
        <div
          className="absolute inset-0 w-full h-full transition-transform duration-75 ease-out"
          style={{
            backgroundImage: `url(${activeRoom.url})`,
            backgroundSize: `${220 * zoom}% 100%`,
            backgroundPosition: `${rotationX * 3.5}px ${rotationY * 2}px`,
            backgroundRepeat: 'repeat-x',
            filter: 'brightness(1.05) contrast(1.02)',
          }}
        >
          {/* Subtle 360 Vignette Grid Overlay */}
          <div className="absolute inset-0 bg-radial from-transparent via-black/10 to-black/50 pointer-events-none" />

          {/* Interactive Room Hotspots */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-100"
            style={{ transform: `translate(${(rotationX % 180) - 90}px, ${rotationY}px) scale(${zoom})` }}
          >
            <div className="animate-bounce bg-teal-500/90 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-2xl border border-white/40 flex items-center gap-1.5 backdrop-blur-md">
              <Eye className="w-3.5 h-3.5" />
              <span>Панорамный обзор 360°</span>
            </div>
          </div>
        </div>

        {/* Center Drag Hint Overlay */}
        {!isDragging && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-black/60 backdrop-blur-md text-white/90 text-xs font-semibold px-4 py-2 rounded-full border border-white/20 flex items-center gap-2 animate-pulse">
            <RotateCw className="w-3.5 h-3.5 text-teal-400" />
            <span>Зажмите и тяните для обзора на 360 градусов</span>
          </div>
        )}
      </div>

      {/* Bottom Room Selector Tabs */}
      <div className="relative z-20 bg-slate-900 border-t border-slate-800 p-3 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-teal-400" /> Комнаты:
          </span>
          {rooms.map((room, idx) => (
            <button
              key={room.id}
              onClick={() => {
                setActiveRoomIndex(idx);
                setRotationX(0);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                activeRoomIndex === idx
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-md shadow-teal-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {room.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
