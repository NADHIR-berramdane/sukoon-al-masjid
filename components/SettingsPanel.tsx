import React from 'react';
import { AppSettings, AppMode } from '../types';
import { Settings, Volume2, Bell, MapPin, Smartphone } from 'lucide-react';

interface SettingsPanelProps {
  settings: AppSettings;
  onUpdate: (newSettings: AppSettings) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onUpdate }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-4">
        <Settings className="w-5 h-5 text-emerald-600" />
        <h2 className="text-xl font-bold text-slate-800">الإعدادات</h2>
      </div>

      {/* Mode Selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-600 block">وضع التشغيل</label>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => onUpdate({ ...settings, mode: AppMode.AUTO })}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
              settings.mode === AppMode.AUTO
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                : 'border-slate-100 hover:border-slate-200 text-slate-500'
            }`}
          >
            <Smartphone className="w-6 h-6 mb-2" />
            <span className="text-xs font-bold">تلقائي</span>
          </button>

          <button
            onClick={() => onUpdate({ ...settings, mode: AppMode.NOTIFY })}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
              settings.mode === AppMode.NOTIFY
                ? 'border-amber-500 bg-amber-50 text-amber-700'
                : 'border-slate-100 hover:border-slate-200 text-slate-500'
            }`}
          >
            <Bell className="w-6 h-6 mb-2" />
            <span className="text-xs font-bold">تنبيه فقط</span>
          </button>

          <button
            onClick={() => onUpdate({ ...settings, mode: AppMode.MANUAL })}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
              settings.mode === AppMode.MANUAL
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-slate-100 hover:border-slate-200 text-slate-500'
            }`}
          >
            <Volume2 className="w-6 h-6 mb-2" />
            <span className="text-xs font-bold">يدوي</span>
          </button>
        </div>
      </div>

      {/* Radius Slider */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <label className="text-sm font-medium text-slate-600 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            نطاق المسجد (Geofence)
          </label>
          <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
            {settings.radius} متر
          </span>
        </div>
        <input
          type="range"
          min="50"
          max="300"
          step="10"
          value={settings.radius}
          onChange={(e) => onUpdate({ ...settings, radius: parseInt(e.target.value) })}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
        />
        <p className="text-xs text-slate-400">
          المسافة التي يتم عندها تفعيل الوضع الصامت تلقائياً.
        </p>
      </div>

      {/* Notifications Toggle */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-600">الإشعارات</span>
        <button
          onClick={() => onUpdate({ ...settings, notificationsEnabled: !settings.notificationsEnabled })}
          className={`w-12 h-6 rounded-full transition-colors relative ${
            settings.notificationsEnabled ? 'bg-emerald-500' : 'bg-slate-300'
          }`}
        >
          <span
            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${
              settings.notificationsEnabled ? 'left-1' : 'left-7'
            }`}
            style={{ transform: settings.notificationsEnabled ? 'translateX(0)' : 'translateX(-100%)', left: settings.notificationsEnabled ? '4px' : 'calc(100% - 20px)' }}
          />
        </button>
      </div>
    </div>
  );
};

export default SettingsPanel;
