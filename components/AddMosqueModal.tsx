import React, { useState } from 'react';
import { X, MapPin, Navigation, Save } from 'lucide-react';
import MapPicker from './MapPicker';
import { Coordinates } from '../types';
import { calculateNewCoordinates } from '../utils/geoUtils';

interface AddMosqueModalProps {
  userLocation: Coordinates;
  onClose: () => void;
  onSave: (name: string, location: Coordinates) => void;
}

const AddMosqueModal: React.FC<AddMosqueModalProps> = ({ userLocation, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'current' | 'map'>('current');
  const [pickedLocation, setPickedLocation] = useState<Coordinates | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (mode === 'current') {
      onSave(name, userLocation);
    } else if (pickedLocation) {
      onSave(name, pickedLocation);
    }
  };

  const handleMapPick = (dx: number, dy: number) => {
    const newCoords = calculateNewCoordinates(userLocation, dx, dy);
    setPickedLocation(newCoords);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-lg text-slate-800">إضافة مسجد يدوياً</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Name Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">اسم المسجد</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: مسجد الرحمن"
              className="w-full p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-right"
              required
            />
          </div>

          {/* Location Mode Tabs */}
          <div className="bg-slate-100 p-1 rounded-xl flex">
            <button
              type="button"
              onClick={() => setMode('current')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                mode === 'current' ? 'bg-white shadow text-emerald-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Navigation className="w-4 h-4" />
              موقعي الحالي
            </button>
            <button
              type="button"
              onClick={() => setMode('map')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                mode === 'map' ? 'bg-white shadow text-emerald-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <MapPin className="w-4 h-4" />
              تحديد الخريطة
            </button>
          </div>

          {/* Location Content */}
          <div className="min-h-[200px] flex items-center justify-center">
            {mode === 'current' ? (
              <div className="text-center space-y-3 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 w-full">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <Navigation className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-bold text-emerald-800">سيتم حفظ موقعك الحالي</p>
                    <p className="text-xs text-emerald-600 mt-1">تأكد أنك داخل المسجد الآن</p>
                </div>
              </div>
            ) : (
                <div className="w-full">
                    <p className="text-xs text-slate-500 mb-2 text-center">اضغط على الموقع التقريبي للمسجد بالنسبة لموقعك</p>
                    <MapPicker onPick={handleMapPick} />
                </div>
            )}
          </div>

          {/* Action Button */}
          <button 
            type="submit"
            disabled={!name || (mode === 'map' && !pickedLocation)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/20"
          >
            <Save className="w-5 h-5" />
            حفظ المسجد
          </button>

        </form>
      </div>
    </div>
  );
};

export default AddMosqueModal;
