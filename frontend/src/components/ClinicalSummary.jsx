import React from 'react';
import { motion } from 'framer-motion';
import { 
  Stethoscope, AlertTriangle, Activity, 
  Thermometer, Weight, Heart, ClipboardCheck, 
  MessageSquare, User, Calendar
} from 'lucide-react';

const ClinicalSummary = ({ patient, onSaveAdvice, initialAdvice }) => {
  const [advice, setAdvice] = React.useState(initialAdvice || '');
  const [isSaving, setIsSaving] = React.useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await onSaveAdvice(advice);
    setIsSaving(false);
  };

  const getSeverityColor = (sev) => {
    switch (sev?.toLowerCase()) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-100';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-100';
      default: return 'text-green-600 bg-green-50 border-green-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Patient Header Summary */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{patient.name}</h3>
              <p className="text-xs text-gray-500 font-medium">
                {patient.age}Y • {patient.gender} • {patient.village}
              </p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getSeverityColor(patient.severity)}`}>
            {patient.severity} Risk
          </span>
        </div>

        {/* Risk Flags */}
        {patient.isHighRisk && (
          <div className="flex flex-wrap gap-2 mb-4">
            {patient.riskFactors?.map((risk, i) => (
              <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-xl border border-red-100">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wide">{risk}</span>
              </div>
            ))}
          </div>
        )}

        {/* Vitals Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <VitalItem icon={Thermometer} label="Temp" value={patient.vitals?.temperature || '--'} color="orange" />
          <VitalItem icon={Weight} label="Weight" value={patient.vitals?.weight || '--'} color="blue" />
          <VitalItem icon={Heart} label="Heart Rate" value={patient.vitals?.heartRate || '--'} color="red" />
          <VitalItem icon={Activity} label="BP" value={patient.vitals?.bloodPressure || '--'} color="green" />
        </div>
      </div>

      {/* Clinical Notes / Symptoms */}
      <div className="bg-indigo-50/50 rounded-3xl p-5 border border-indigo-100/50">
        <div className="flex items-center gap-2 mb-4">
          <ClipboardCheck className="w-5 h-5 text-indigo-600" />
          <h4 className="text-sm font-bold text-gray-800">Clinical Observations</h4>
        </div>
        <div className="space-y-3">
          <div>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1.5">Symptoms Reported</p>
            <div className="flex flex-wrap gap-1.5">
              {patient.symptoms?.map((s, i) => (
                <span key={i} className="px-2.5 py-1 bg-white border border-indigo-100 rounded-lg text-xs font-medium text-indigo-700">
                  {s}
                </span>
              ))}
            </div>
          </div>
          {patient.visits?.[patient.visits.length - 1]?.notes && (
            <div>
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1.5">Latest Visit Transcript Summary</p>
              <p className="text-xs text-gray-600 leading-relaxed italic bg-white p-3 rounded-2xl border border-indigo-50">
                "{patient.visits[patient.visits.length - 1].notes.substring(0, 200)}..."
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Doctor Advice Input */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm ring-1 ring-primary-500/10">
        <div className="flex items-center gap-2 mb-4">
          <Stethoscope className="w-5 h-5 text-primary-600" />
          <h4 className="text-sm font-bold text-gray-800">Clinical Advice (Doctor's Note)</h4>
        </div>
        <textarea
          value={advice}
          onChange={(e) => setAdvice(e.target.value)}
          placeholder="Enter clinical recommendations, medication adjustments, or referral instructions..."
          className="w-full h-32 p-4 text-sm bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all resize-none"
        />
        <div className="flex justify-end mt-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2.5 bg-gradient-primary text-white text-sm font-bold rounded-xl shadow-lg shadow-primary-600/20 flex items-center gap-2 disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : (
              <>
                <MessageSquare className="w-4 h-4" />
                Save Advice
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
};

const VitalItem = ({ icon: Icon, label, value, color }) => {
  const colors = {
    orange: 'bg-orange-50 text-orange-600',
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-600'
  };

  return (
    <div className="p-3 bg-gray-50 rounded-2xl flex flex-col items-center">
      <div className={`w-8 h-8 ${colors[color]} rounded-full flex items-center justify-center mb-1.5`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-[9px] font-bold text-gray-400 uppercase">{label}</p>
      <p className="text-xs font-bold text-gray-800">{value}</p>
    </div>
  );
};

export default ClinicalSummary;
