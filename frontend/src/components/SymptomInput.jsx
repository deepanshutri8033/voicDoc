import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus } from 'lucide-react';

export default function SymptomInput({ symptoms, setSymptoms, placeholder = "Add a symptom..." }) {
  const [inputValue, setInputValue] = useState('');

  const handleAddSymptom = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = inputValue.trim().replace(/,$/, '');
      if (val && !symptoms.includes(val)) {
        setSymptoms([...symptoms, val]);
        setInputValue('');
      }
    }
  };

  const removeSymptom = (index) => {
    setSymptoms(symptoms.filter((_, i) => i !== index));
  };

  const handlePlusClick = () => {
    const val = inputValue.trim();
    if (val && !symptoms.includes(val)) {
      setSymptoms([...symptoms, val]);
      setInputValue('');
    }
  };

  return (
    <div className="space-y-3">
      {/* Chips Container */}
      <div className="flex flex-wrap gap-2 min-h-[40px]">
        <AnimatePresence>
          {symptoms.map((symptom, index) => (
            <motion.div
              key={`${symptom}-${index}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-xl flex items-center gap-2 shadow-sm"
            >
              <span className="text-sm font-semibold text-primary-700 capitalize">{symptom}</span>
              <button
                type="button"
                onClick={() => removeSymptom(index)}
                className="hover:bg-primary-200 rounded-full p-0.5 transition-colors"
              >
                <X className="w-3 h-3 text-primary-600" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {symptoms.length === 0 && (
          <p className="text-xs text-gray-400 italic mt-1.5 ml-1">No symptoms added yet</p>
        )}
      </div>

      {/* Input Field */}
      <div className="relative group">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleAddSymptom}
          placeholder={placeholder}
          className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all group-hover:bg-white group-hover:border-gray-200"
        />
        <button
          type="button"
          onClick={handlePlusClick}
          disabled={!inputValue.trim()}
          className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
            inputValue.trim()
              ? 'bg-primary-600 text-white shadow-md shadow-primary-600/30 active:scale-95'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <p className="text-[10px] text-gray-400 ml-1">Tip: Press Enter or use commas to add symptoms</p>
    </div>
  );
}
