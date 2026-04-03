import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, UserPlus, Stethoscope, Users, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authAPI } from '../utils/api';

export default function Signup() {
  const [step, setStep] = useState(1); // 1 = role selection, 2 = form
  const [userType, setUserType] = useState(null); // 'worker' or 'citizen'
  const [form, setForm] = useState({
    name: '', email: '', phone: '', village: '', password: '', role: 'asha',
    supervisorId: '', supervisorName: ''
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [supervisors, setSupervisors] = useState([]);
  const navigate = useNavigate();
  const { register } = useAuth();

  useEffect(() => {
    if (userType === 'worker' && form.role === 'asha') {
      fetchSupervisors();
    }
  }, [userType, form.role]);

  const fetchSupervisors = async () => {
    try {
      const data = await authAPI.getSupervisors();
      setSupervisors(data);
    } catch (err) {
      console.error('Failed to fetch supervisors:', err);
    }
  };

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const selectRole = (type) => {
    setUserType(type);
    if (type === 'citizen') {
      setForm(f => ({ ...f, role: 'citizen' }));
    }
    setStep(2);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.password) {
      setError('Name, email, and password are required');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const payload = { ...form };
      if (form.role === 'asha' && form.supervisorId) {
        const selectedSup = supervisors.find(s => s._id === form.supervisorId);
        if (selectedSup) {
          payload.supervisorName = selectedSup.name;
        }
      }
      await register(payload);
      navigate(form.role === 'citizen' ? '/citizen' : '/');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const workerFields = [
    { key: 'name', label: 'Full Name', placeholder: 'Enter your name', type: 'text' },
    { key: 'email', label: 'Email', placeholder: 'you@example.com', type: 'email' },
    { key: 'phone', label: 'Phone Number', placeholder: '+91 98765 43210', type: 'tel' },
    { key: 'village', label: 'Village / Area', placeholder: 'Enter village name', type: 'text' },
  ];

  const citizenFields = [
    { key: 'name', label: 'Full Name', placeholder: 'Apna naam likhein', type: 'text' },
    { key: 'email', label: 'Email', placeholder: 'you@example.com', type: 'email' },
    { key: 'phone', label: 'Phone Number', placeholder: '+91 98765 43210', type: 'tel' },
    { key: 'village', label: 'Village / Gaon', placeholder: 'Apna gaon likhein', type: 'text' },
  ];

  const fields = userType === 'citizen' ? citizenFields : workerFields;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 flex flex-col items-center justify-center px-6 py-10 relative overflow-hidden">
      <div className="absolute top-10 -right-20 w-72 h-72 bg-primary-400/15 rounded-full blur-3xl" />
      <div className="absolute bottom-10 -left-20 w-60 h-60 bg-primary-300/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-16 h-16 bg-white/15 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20"
          >
            <UserPlus className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-2xl font-bold text-white">Create Account</h1>
          <p className="text-primary-200 text-sm mt-1">Join VoiceDoc AI</p>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            // Step 1: Role Selection
            <motion.div
              key="role-select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-3xl p-6 shadow-xl"
            >
              <h2 className="text-lg font-bold text-gray-800 mb-1">Who are you?</h2>
              <p className="text-sm text-gray-500 mb-5">Select your role to continue</p>

              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => selectRole('worker')}
                  className="w-full flex items-center gap-4 p-4 bg-primary-50 border-2 border-primary-200 rounded-2xl hover:border-primary-400 transition-colors text-left"
                >
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Stethoscope className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">Healthcare Worker</p>
                    <p className="text-xs text-gray-500 mt-0.5">ASHA Worker, Doctor, or Supervisor</p>
                  </div>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => selectRole('citizen')}
                  className="w-full flex items-center gap-4 p-4 bg-teal-50 border-2 border-teal-200 rounded-2xl hover:border-teal-400 transition-colors text-left"
                >
                  <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">Citizen / Patient</p>
                    <p className="text-xs text-gray-500 mt-0.5">Village resident — view your health data</p>
                  </div>
                </motion.button>
              </div>

              <div className="mt-5 text-center">
                <span className="text-sm text-gray-500">Already registered? </span>
                <Link to="/login" className="text-sm text-primary-600 font-semibold hover:underline">
                  Sign In
                </Link>
              </div>
            </motion.div>
          ) : (
            // Step 2: Registration Form
            <motion.div
              key="signup-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-3xl p-6 shadow-xl"
            >
              <div className="flex items-center gap-2 mb-4">
                <motion.button whileTap={{ scale: 0.9 }} onClick={() => setStep(1)} className="text-gray-400 hover:text-gray-600">
                  ←
                </motion.button>
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    {userType === 'citizen' ? '👤 Citizen Registration' : '🩺 Worker Registration'}
                  </h2>
                  <p className="text-xs text-gray-500">Fill in your details</p>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                  {error}
                </div>
              )}

              <form onSubmit={handleSignup} className="space-y-3.5">
                {fields.map((field) => (
                  <div key={field.key}>
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{field.label}</label>
                    <input
                      type={field.type}
                      value={form[field.key]}
                      onChange={(e) => update(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
                    />
                  </div>
                ))}

                {userType === 'worker' && (
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Role</label>
                    <select
                      value={form.role}
                      onChange={(e) => update('role', e.target.value)}
                      className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition text-gray-700"
                    >
                      <option value="asha">ASHA Worker</option>
                      <option value="doctor">Doctor</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="admin">System Admin</option>
                    </select>
                  </div>
                )}

                {userType === 'worker' && form.role === 'asha' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Assign to Supervisor</label>
                    <select
                      value={form.supervisorId}
                      onChange={(e) => update('supervisorId', e.target.value)}
                      required
                      className="w-full mt-1 px-4 py-3 bg-primary-50 border border-primary-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition text-gray-700"
                    >
                      <option value="">Select your supervisor</option>
                      {supervisors.map(sup => (
                        <option key={sup._id} value={sup._id}>
                          {sup.name} ({sup.village || 'No village specified'})
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-primary-600 mt-1 ml-1 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Select who you report to
                    </p>
                  </motion.div>
                )}

                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Password</label>
                  <div className="relative mt-1">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={form.password}
                      onChange={(e) => update('password', e.target.value)}
                      placeholder="Create password (min 6 characters)"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition pr-10"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full py-3.5 ${userType === 'citizen' ? 'bg-gradient-to-r from-teal-500 to-teal-700' : 'bg-gradient-primary'} text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg disabled:opacity-70 transition mt-2`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Create Account <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </form>

              <div className="mt-5 text-center">
                <span className="text-sm text-gray-500">Already registered? </span>
                <Link to="/login" className="text-sm text-primary-600 font-semibold hover:underline">
                  Sign In
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
