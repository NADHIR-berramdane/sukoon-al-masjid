import React from 'react';
import { Bell, BellOff, MapPin } from 'lucide-react';
import { Mosque } from '../types';

interface StatusCardProps {
  isSilent: boolean;
  nearestMosque: Mosque | null;
  radius: number;
  onManualToggle: () => void;
  isInsideGeofence: boolean;
}

const StatusCard: React.FC<StatusCardProps> = ({ 
  isSilent, 
  nearestMosque, 
  radius, 
  onManualToggle,
  isInsideGeofence
}) => {
  return (
    <div 
      className={`relative overflow-hidden rounded-3xl p-8 text-center transition-all duration-500 shadow-xl ${
        isSilent 
          ? 'bg-slate-900 text-white shadow-slate-900/20' 
          : 'bg-white text-slate-800 shadow-emerald-900/5'
      }`}
    >
      {/* Background Pattern */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
         <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <pattern id="islamic-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M20 0 L40 20 L20 40 L0 20 Z" fill="currentColor" />
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#islamic-pattern)" />
         </svg>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <div 
            onClick={onManualToggle}
            className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 cursor-pointer transition-transform hover:scale-105 active:scale-95 ${
            isSilent ? 'bg-slate-800 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
            }`}
        >
            {isSilent ? <BellOff className="w-10 h-10" /> : <Bell className="w-10 h-10" />}
        </div>

        <h1 className="text-2xl font-bold mb-2">
            {isSilent ? 'الوضع الصامت' : 'الوضع العام'}
        </h1>
        
        <p className={`text-sm mb-6 ${isSilent ? 'text-slate-400' : 'text-slate-500'}`}>
            {isSilent 
                ? 'تم كتم الصوت لاحترام قدسية المكان' 
                : 'الجهاز في وضع الصوت الطبيعي'}
        </p>

        {nearestMosque ? (
             <div className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full max-w-xs ${
                 isSilent ? 'bg-slate-800' : 'bg-slate-50 border border-slate-100'
             }`}>
                <div className={`p-2 rounded-lg ${isSilent ? 'bg-slate-700' : 'bg-white'}`}>
                    <MapPin className={`w-5 h-5 ${isInsideGeofence ? 'text-emerald-500' : 'text-amber-500'}`} />
                </div>
                <div className="text-right flex-1">
                    <p className={`text-xs font-medium mb-1 ${isSilent ? 'text-slate-400' : 'text-slate-500'}`}>
                        {isInsideGeofence ? 'أنت داخل نطاق:' : 'أقرب مسجد:'}
                    </p>
                    <p className="font-bold truncate text-sm">{nearestMosque.name}</p>
                </div>
                <div className={`text-xs font-bold ${isInsideGeofence ? 'text-emerald-500' : 'text-slate-400'}`}>
                    {Math.round(nearestMosque.distance)}م
                </div>
             </div>
        ) : (
            <div className={`p-4 rounded-xl text-sm ${isSilent ? 'bg-slate-800 text-slate-400' : 'bg-slate-50 text-slate-500'}`}>
                جاري البحث عن مساجد قريبة...
            </div>
        )}
      </div>
    </div>
  );
};

export default StatusCard;
