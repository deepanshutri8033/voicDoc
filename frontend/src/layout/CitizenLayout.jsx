import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, Heart, Syringe, MessageCircle, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

export default function CitizenLayout() {
  const location = useLocation();
  const { t } = useLanguage();
  const { user } = useAuth();

  const navItems = [
    { to: '/citizen', icon: Home, label: 'Home' },
    { to: '/citizen/health', icon: Heart, label: 'Health' },
    { to: '/citizen/vaccines', icon: Syringe, label: 'Vaccines' },
    { to: '/citizen/ai-help', icon: MessageCircle, label: 'AI Help' },
    { to: '/citizen/profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="min-h-screen bg-[#f0f7f4] max-w-md mx-auto relative">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-teal-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-700 rounded-xl flex items-center justify-center">
            <Heart className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-sm font-bold text-gray-800">VoiceDoc AI</span>
            <p className="text-[10px] text-teal-600 -mt-0.5">Patient Portal</p>
          </div>
        </div>
        <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
          <span className="text-xs font-bold text-teal-700">
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </span>
        </div>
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
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.06)] border-t border-gray-100 pb-safe z-50">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/citizen'}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 px-3 py-1 transition-colors relative ${
                    isActive ? 'text-teal-600' : 'text-gray-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] font-medium">{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="citizen-nav-indicator"
                        className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 bg-teal-600 rounded-full"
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
