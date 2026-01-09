import React, { useRef, useState, useEffect } from 'react';
import { MapPin, User } from 'lucide-react';

interface MapPickerProps {
  onPick: (xMeters: number, yMeters: number) => void;
}

const MapPicker: React.FC<MapPickerProps> = ({ onPick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pinPosition, setPinPosition] = useState<{ x: number; y: number } | null>(null);
  const RANGE_METERS = 300; // The map view shows +/- 300 meters

  const handleClick = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Convert pixel offset to meters
    // Scale: width = 2 * RANGE_METERS
    const scale = (RANGE_METERS * 2) / rect.width;
    
    const dxMeters = (x - centerX) * scale;
    const dyMeters = (centerY - y) * scale; // Y is inverted in screen coords vs map coords (up is +)

    setPinPosition({ x, y });
    onPick(dxMeters, dyMeters);
  };

  return (
    <div className="relative w-full aspect-square bg-slate-50 border-2 border-slate-200 rounded-xl overflow-hidden cursor-crosshair group"
         ref={containerRef}
         onClick={handleClick}
    >
      {/* Grid Lines */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ 
             backgroundImage: 'linear-gradient(#94a3b8 1px, transparent 1px), linear-gradient(90deg, #94a3b8 1px, transparent 1px)',
             backgroundSize: '20px 20px'
           }}
      ></div>

      {/* Center (User) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
        <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm z-10"></div>
        <div className="w-16 h-16 bg-blue-500/10 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
      </div>
      <div className="absolute top-1/2 left-1/2 mt-3 -translate-x-1/2 text-[10px] font-bold text-blue-600 bg-white/80 px-1 rounded pointer-events-none">
        موقعك
      </div>

      {/* Selected Pin */}
      {pinPosition && (
        <div 
            className="absolute -translate-x-1/2 -translate-y-full pointer-events-none transition-all duration-200 ease-out"
            style={{ left: pinPosition.x, top: pinPosition.y }}
        >
            <MapPin className="w-8 h-8 text-emerald-600 fill-emerald-100 drop-shadow-md" />
        </div>
      )}

      {/* Hover Helper */}
      <div className="absolute top-2 right-2 bg-white/90 text-[10px] text-slate-500 px-2 py-1 rounded shadow-sm pointer-events-none">
        اضغط لتحديد الموقع
      </div>
    </div>
  );
};

export default MapPicker;
