import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Globe, Moon, Bell, Wifi, WifiOff, Shield, Download, Info, ChevronRight, ToggleLeft, ToggleRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';

export default function Settings() {
  const navigate = useNavigate();
  const { t, lang, setLang, languages } = useLanguage();
  const [settings, setSettings] = useState({
    darkMode: false, notifications: true, offlineMode: false, autoSync: true,
    dataCompression: true, locationAccess: true, biometric: false,
  });

  const toggle = (key) => setSettings((s) => ({ ...s, [key]: !s[key] }));

  const Toggle = ({ active, onToggle }) => (
    <button onClick={onToggle} className="transition-colors">
      {active ? <ToggleRight className="w-8 h-8 text-primary-600" /> : <ToggleLeft className="w-8 h-8 text-gray-300" />}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-gray-900">{t('settings')}</h1>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-6">
        {/* Language Selection */}
        <div className="bg-white rounded-2xl p-4 shadow-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-primary-50 rounded-xl flex items-center justify-center">
              <Globe className="w-4 h-4 text-primary-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-gray-800">{t('language')}</p>
              <p className="text-xs text-gray-400">Choose your preferred language</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                  lang === l.code
                    ? 'bg-primary-50 border-primary-100'
                    : 'bg-gray-50 border-transparent hover:bg-gray-100'
                }`}
              >
                <span className="text-xl mb-1">{l.flag}</span>
                <span className={`text-[10px] font-bold ${lang === l.code ? 'text-primary-700' : 'text-gray-500'}`}>
                  {l.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-card divide-y divide-gray-50">
          {[
            { icon: Moon, key: 'darkMode', label: t('darkMode'), subtitle: t('reduceEyeStrain') },
            { icon: Bell, key: 'notifications', label: t('notifications'), subtitle: t('pushAlerts') },
            { icon: WifiOff, key: 'offlineMode', label: t('offlineMode'), subtitle: t('workWithoutInternet') },
            { icon: Wifi, key: 'autoSync', label: t('autoSync'), subtitle: t('syncWhenOnline') },
            { icon: Download, key: 'dataCompression', label: t('dataCompression'), subtitle: t('reduceDataUsage') },
            { icon: Shield, key: 'locationAccess', label: t('gpsLocation'), subtitle: t('trackPatientLocations') },
            { icon: Shield, key: 'biometric', label: t('biometricLock'), subtitle: t('fingerprintFace') },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.key} className="flex items-center gap-3 p-4">
                <div className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center flex-shrink-0"><Icon className="w-4 h-4 text-gray-500" /></div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.subtitle}</p>
                </div>
                <Toggle active={settings[item.key]} onToggle={() => toggle(item.key)} />
              </div>
            );
          })}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-4 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center"><Info className="w-4 h-4 text-gray-500" /></div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">{t('aboutVoiceDoc')}</p>
              <p className="text-xs text-gray-400">Version 2.1.0</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
