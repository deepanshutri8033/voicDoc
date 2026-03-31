import { motion } from 'framer-motion';

export function StatCard({ value, label, color = 'primary', icon }) {
  const colors = {
    primary: 'border-primary-200 bg-primary-50 text-primary-700',
    accent: 'border-accent-200 bg-accent-50 text-accent-700',
    danger: 'border-danger-200 bg-danger-50 text-danger-700',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`rounded-2xl border p-4 text-center ${colors[color]} transition-shadow hover:shadow-card-hover`}
    >
      {icon && <div className="text-xl mb-1">{icon}</div>}
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs font-medium opacity-70 mt-0.5">{label}</div>
    </motion.div>
  );
}

export function VisitCard({ visit, onClick }) {
  const severityColors = {
    high: 'bg-red-500',
    medium: 'bg-amber-400',
    low: 'bg-green-400',
  };

  return (
    <motion.div
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white rounded-2xl p-4 shadow-card flex items-center gap-3 cursor-pointer hover:shadow-card-hover transition-shadow"
    >
      <div className={`w-2.5 h-2.5 rounded-full ${severityColors[visit.severity]} flex-shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-800 text-sm truncate">{visit.patientName}</p>
        <p className="text-xs text-gray-500 mt-0.5">
          {visit.condition} • {visit.duration} • {visit.type}
        </p>
      </div>
      <span className="text-xs text-gray-400 flex-shrink-0">{visit.time}</span>
    </motion.div>
  );
}

export function SectionHeader({ title, action, onAction }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{title}</h3>
      {action && (
        <button onClick={onAction} className="text-xs text-primary-600 font-semibold hover:underline">
          {action}
        </button>
      )}
    </div>
  );
}

export function SymptomTag({ label, icon }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 border border-primary-200 text-primary-700 rounded-full text-xs font-medium">
      {icon && <span>{icon}</span>}
      {label}
    </span>
  );
}

export function SeverityBar({ level }) {
  const getPosition = () => {
    if (level === 'low') return 20;
    if (level === 'medium') return 50;
    return 80;
  };
  const getColor = () => {
    if (level === 'low') return 'bg-green-500';
    if (level === 'medium') return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-2">
        <span className={level === 'low' ? 'font-bold text-green-600' : ''}>Low</span>
        <span className={level === 'medium' ? 'font-bold text-amber-600' : ''}>Medium</span>
        <span className={level === 'high' ? 'font-bold text-red-600' : ''}>High</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden relative">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${getPosition()}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full ${getColor()}`}
        />
      </div>
    </div>
  );
}

export function AlertBanner({ icon, children, variant = 'warning' }) {
  const variants = {
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    danger: 'bg-red-50 border-red-200 text-red-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  return (
    <div className={`rounded-2xl border p-4 flex items-start gap-3 ${variants[variant]}`}>
      {icon && <span className="text-lg flex-shrink-0 mt-0.5">{icon}</span>}
      <div className="text-sm">{children}</div>
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-card animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-3 h-3 bg-gray-200 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-gray-200 rounded w-3/4" />
          <div className="h-2 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, backTo, rightAction }) {
  return (
    <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        {rightAction}
      </div>
    </div>
  );
}
