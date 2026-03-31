import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, BarChart3, FolderOpen, User, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../hooks/useLanguage';

export default function AppLayout() {
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { to: '/', icon: Home, label: t('home') },
    { to: '/village-dashboard', icon: BarChart3, label: t('dashboard') },
    { to: '/record', icon: Mic, label: '', isCenterAction: true },
    { to: '/notifications', icon: FolderOpen, label: t('records') },
    { to: '/profile', icon: User, label: t('profile') },
  ];

  return (
    <div className="min-h-screen bg-[#f8faf9] max-w-md mx-auto relative">
      {/* Top Language Switcher Bar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-gradient-primary rounded-lg flex items-center justify-center">
            <Mic className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-bold text-gray-800">VoiceDoc AI</span>
        </div>
        <LanguageSwitcher />
      </div>

      {/* Page content */}
      <main className="pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white shadow-bottom-nav border-t border-gray-100 pb-safe z-50">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (item.isCenterAction) {
              return (
                <NavLink key={item.to} to={item.to} className="relative -mt-7">
                  <div className="w-14 h-14 rounded-full bg-gradient-primary flex items-center justify-center shadow-lg shadow-primary-600/30">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </NavLink>
              );
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 px-3 py-1 transition-colors relative ${
                    isActive ? 'text-primary-600' : 'text-gray-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] font-medium">{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary-600 rounded-full"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
