import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Navigation, Info, Moon, Settings as SettingsIcon, Plus, Download } from 'lucide-react';

import { AppMode, AppSettings, Coordinates, Mosque } from './types';
import { getCurrentLocation, calculateDistance } from './services/geoService';
import { findNearbyMosques } from './services/geminiService';

import StatusCard from './components/StatusCard';
import SettingsPanel from './components/SettingsPanel';
import RadarView from './components/RadarView';
import AddMosqueModal from './components/AddMosqueModal';

const DEFAULT_SETTINGS: AppSettings = {
  mode: AppMode.AUTO,
  radius: 100, // 100 meters default
  notificationsEnabled: true,
  restoreSound: true,
};

const App: React.FC = () => {
  // Load settings from LocalStorage
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
        const savedSettings = localStorage.getItem('sukoon_settings');
        return savedSettings ? JSON.parse(savedSettings) : DEFAULT_SETTINGS;
    } catch (e) {
        return DEFAULT_SETTINGS;
    }
  });

  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [apiMosques, setApiMosques] = useState<Mosque[]>([]);
  
  // Load Custom Mosques from LocalStorage
  const [customMosques, setCustomMosques] = useState<Mosque[]>(() => {
    try {
        const saved = localStorage.getItem('sukoon_custom_mosques');
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
  });
  
  const [isSilent, setIsSilent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  // Combine and Sort Mosques by distance
  const getSortedMosques = useCallback(() => {
    if (!userLocation) return [];
    
    // Recalculate distances for custom mosques based on current user location
    const activeCustomMosques = customMosques.map(m => {
        if (!m.coordinates) return m;
        return {
            ...m,
            distance: calculateDistance(userLocation, m.coordinates)
        };
    });

    const all = [...apiMosques, ...activeCustomMosques];
    return all.sort((a, b) => a.distance - b.distance);
  }, [apiMosques, customMosques, userLocation]);

  const mosques = getSortedMosques();
  const nearestMosque = mosques.length > 0 ? mosques[0] : null;
  const isInsideGeofence = nearestMosque ? nearestMosque.distance <= settings.radius : false;

  // 1. Initial Load & Geolocation & Install Prompt
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const coords = await getCurrentLocation();
        setUserLocation(coords);
        
        // Fetch Mosques via Gemini
        const foundMosques = await findNearbyMosques(coords);
        setApiMosques(foundMosques);
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'حدث خطأ غير متوقع');
        setLoading(false);
      }
    };

    init();

    // Listen for PWA install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        setInstallPrompt(e);
    });
  }, []); // Run once on mount

  // 2. Logic for Auto-Switching Mode based on Geofence
  useEffect(() => {
    if (settings.mode === AppMode.MANUAL) return;

    if (isInsideGeofence) {
      if (!isSilent) {
        // Entering Mosque Zone
        if (settings.mode === AppMode.AUTO) {
          setIsSilent(true);
          sendNotification("سكون المسجد", "تم تفعيل الوضع الصامت لأنك بالقرب من مسجد.");
        } else if (settings.mode === AppMode.NOTIFY) {
          sendNotification("تنبيه مسجد", "أنت بالقرب من مسجد، يرجى وضع الهاتف على الصامت.");
        }
      }
    } else {
      if (isSilent && settings.mode === AppMode.AUTO && settings.restoreSound) {
        // Exiting Mosque Zone
        setIsSilent(false);
        sendNotification("سكون المسجد", "تم إعادة وضع الصوت الطبيعي.");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInsideGeofence, settings.mode, settings.restoreSound, settings.radius]);

  // Persist Data Effects
  useEffect(() => {
    localStorage.setItem('sukoon_custom_mosques', JSON.stringify(customMosques));
  }, [customMosques]);

  useEffect(() => {
    localStorage.setItem('sukoon_settings', JSON.stringify(settings));
  }, [settings]);

  // Helper to send browser notification
  const sendNotification = (title: string, body: string) => {
    if (!settings.notificationsEnabled) return;
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
      new Notification(title, { body, icon: '/icon.png' });
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          new Notification(title, { body, icon: '/icon.png' });
        }
      });
    }
  };

  const handleManualToggle = () => {
    setIsSilent(!isSilent);
  };

  const handleAddMosque = (name: string, location: Coordinates) => {
    if (!userLocation) return;
    
    const newMosque: Mosque = {
        id: `custom-${Date.now()}`,
        name: name,
        distance: calculateDistance(userLocation, location),
        coordinates: location,
        address: "موقع مضاف يدوياً",
        isCustom: true
    };
    
    setCustomMosques(prev => [...prev, newMosque]);
    setShowAddModal(false);
  };

  const handleInstallClick = async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
          setInstallPrompt(null);
      }
  };

  // Simulation Helper
  const simulateDistanceChange = (delta: number) => {
    setApiMosques(prev => prev.map(m => ({
        ...m,
        distance: Math.max(0, m.distance + delta)
    })).sort((a, b) => a.distance - b.distance));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-bold text-slate-700">جاري تحديد الموقع والبحث عن المساجد...</h2>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isSilent ? 'bg-slate-950' : 'bg-slate-50'}`}>
      
      {/* Header */}
      <header className={`p-6 flex justify-between items-center ${isSilent ? 'text-white' : 'text-slate-800'}`}>
        <div className="flex items-center gap-2">
            <Moon className={`w-6 h-6 ${isSilent ? 'text-emerald-400' : 'text-emerald-600'}`} />
            <span className="font-bold text-lg">سكون المسجد</span>
        </div>
        <div className="flex gap-2">
            {installPrompt && (
                <button 
                    onClick={handleInstallClick}
                    className={`p-2 rounded-full transition-colors animate-bounce ${isSilent ? 'bg-emerald-900 text-emerald-400 border border-emerald-800' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-200'}`}
                    title="تثبيت التطبيق"
                >
                    <Download className="w-5 h-5" />
                </button>
            )}
            <button 
                onClick={() => setShowAddModal(true)}
                className={`p-2 rounded-full transition-colors ${isSilent ? 'bg-slate-800 hover:bg-slate-700' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
            >
                <Plus className="w-5 h-5" />
            </button>
            <button 
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded-full transition-colors ${isSilent ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white shadow-sm hover:bg-slate-100'}`}
            >
                <SettingsIcon className="w-5 h-5" />
            </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pb-24 space-y-6">
        
        {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-start gap-2">
                <Info className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
            </div>
        )}

        <StatusCard 
            isSilent={isSilent}
            nearestMosque={nearestMosque}
            radius={settings.radius}
            onManualToggle={handleManualToggle}
            isInsideGeofence={isInsideGeofence}
        />

        {showSettings && (
            <SettingsPanel settings={settings} onUpdate={setSettings} />
        )}

        <div className={`rounded-3xl p-6 ${isSilent ? 'bg-slate-900/50 border border-slate-800' : 'bg-white shadow-sm border border-slate-100'}`}>
            <div className="flex justify-between items-center mb-4">
                <h3 className={`font-bold ${isSilent ? 'text-slate-300' : 'text-slate-700'}`}>الخريطة الرادارية</h3>
                <span className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-600">تجريبي</span>
            </div>
            <RadarView mosques={mosques} radius={settings.radius} />
            <div className="mt-4 pt-4 border-t border-slate-100/10 flex justify-center gap-4">
                <button 
                    onClick={() => simulateDistanceChange(-10)}
                    className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-bold hover:bg-emerald-200"
                >
                    اقترب 10م
                </button>
                <button 
                    onClick={() => simulateDistanceChange(10)}
                    className="px-3 py-1 bg-rose-100 text-rose-700 rounded text-xs font-bold hover:bg-rose-200"
                >
                    ابتعد 10م
                </button>
            </div>
        </div>

        <div className="space-y-3">
            <h3 className={`font-bold px-2 ${isSilent ? 'text-slate-400' : 'text-slate-600'}`}>المساجد القريبة</h3>
            {mosques.map(mosque => (
                <div 
                    key={mosque.id}
                    className={`flex items-center gap-3 p-4 rounded-xl transition-all ${
                        isSilent 
                        ? 'bg-slate-900 border border-slate-800' 
                        : 'bg-white border border-slate-100'
                    }`}
                >
                    <div className={`p-2 rounded-lg ${mosque.isCustom ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {mosque.isCustom ? <MapPin className="w-5 h-5" /> : <Navigation className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 text-right">
                        <div className="flex items-center gap-2">
                            <h4 className={`font-bold text-sm ${isSilent ? 'text-slate-200' : 'text-slate-800'}`}>{mosque.name}</h4>
                            {mosque.isCustom && <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 rounded">يدوي</span>}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">يبعد {Math.round(mosque.distance)} متر</p>
                    </div>
                    {mosque.googleMapsUri && (
                        <a href={mosque.googleMapsUri} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-500">
                            <Navigation className="w-4 h-4" />
                        </a>
                    )}
                </div>
            ))}
            {mosques.length === 0 && !loading && (
                <div className="text-center p-8 text-slate-400">
                    لا توجد مساجد قريبة تم اكتشافها.
                </div>
            )}
        </div>

      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-[10px] text-slate-400 pb-8">
        نسخة ويب PWA - يمكن تثبيتها كتطبيق على الهاتف
      </footer>

      {/* Modals */}
      {showAddModal && userLocation && (
        <AddMosqueModal 
            userLocation={userLocation} 
            onClose={() => setShowAddModal(false)} 
            onSave={handleAddMosque}
        />
      )}
    </div>
  );
};

export default App;