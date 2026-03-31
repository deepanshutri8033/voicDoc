import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, UserPlus } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { SuccessToast } from '../components/PolishComponents';

export default function PatientForm() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [form, setForm] = useState({
    name: 'Sunita ka Baccha',
    age: '8',
    ageUnit: 'months',
    gender: 'Male',
    guardianName: 'Sunita Devi',
    village: 'Rampur',
    phone: '',
    weight: '5.2',
    temperature: '102',
    symptoms: 'Bukhar (3 din), kuch kha nahi raha, wajan kam',
    currentMedications: '',
    allergies: '',
    notes: '',
  });

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setShowToast(true);
      setTimeout(() => navigate('/review'), 1500);
    }, 1000);
  };

  const inputClass = 'w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition';
  const labelClass = 'text-xs font-semibold text-gray-500 uppercase tracking-wide';

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <SuccessToast message="Patient saved!" visible={showToast} onClose={() => setShowToast(false)} />

      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">{t('patientDetails')}</h1>
          </div>
          <UserPlus className="w-5 h-5 text-primary-600" />
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-28">
        {/* Personal Info */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-4 shadow-card space-y-3">
          <h3 className="text-xs font-bold text-primary-600 uppercase tracking-wider">{t('personalInfo')}</h3>
          <div>
            <label className={labelClass}>{t('patientName')}</label>
            <input type="text" value={form.name} onChange={(e) => update('name', e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>{t('age')}</label>
              <input type="number" value={form.age} onChange={(e) => update('age', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('unit')}</label>
              <select value={form.ageUnit} onChange={(e) => update('ageUnit', e.target.value)} className={inputClass}>
                <option>months</option><option>years</option><option>days</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>{t('gender')}</label>
              <select value={form.gender} onChange={(e) => update('gender', e.target.value)} className={inputClass}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>{t('guardianName')}</label>
            <input type="text" value={form.guardianName} onChange={(e) => update('guardianName', e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>{t('village')}</label>
              <input type="text" value={form.village} onChange={(e) => update('village', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('phone')}</label>
              <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+91" className={inputClass} />
            </div>
          </div>
        </motion.div>

        {/* Vitals */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-4 shadow-card space-y-3">
          <h3 className="text-xs font-bold text-primary-600 uppercase tracking-wider">{t('vitals')}</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>{t('weight')} (kg)</label>
              <input type="text" value={form.weight} onChange={(e) => update('weight', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('temperature')} (°F)</label>
              <input type="text" value={form.temperature} onChange={(e) => update('temperature', e.target.value)} className={inputClass} />
            </div>
          </div>
        </motion.div>

        {/* Symptoms */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl p-4 shadow-card space-y-3">
          <h3 className="text-xs font-bold text-primary-600 uppercase tracking-wider">{t('symptomsNotes')}</h3>
          <div>
            <label className={labelClass}>{t('symptomsDescription')}</label>
            <textarea value={form.symptoms} onChange={(e) => update('symptoms', e.target.value)} rows={3} className={inputClass + ' resize-none'} />
          </div>
          <div>
            <label className={labelClass}>{t('currentMedications')}</label>
            <input type="text" value={form.currentMedications} onChange={(e) => update('currentMedications', e.target.value)} placeholder="None" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t('allergies')}</label>
            <input type="text" value={form.allergies} onChange={(e) => update('allergies', e.target.value)} placeholder="None known" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t('additionalNotes')}</label>
            <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} rows={2} placeholder="Any other observations..." className={inputClass + ' resize-none'} />
          </div>
        </motion.div>
      </div>

      {/* Fixed Save Button */}
      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-5">
        <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={handleSave} disabled={saving}
          className="w-full py-3.5 bg-gradient-primary text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30 disabled:opacity-70">
          {saving ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <><Save className="w-4 h-4" /> {t('saveReview')}</>
          )}
        </motion.button>
      </div>
    </div>
  );
}
