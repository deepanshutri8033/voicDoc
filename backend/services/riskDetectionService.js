/**
 * Risk Detection Engine
 * Rules-based engine for detecting high-risk conditions:
 * - High-risk pregnancy (high BP, swelling, preeclampsia)
 * - Fever (temperature > 101°F for > 2 days)
 * - Malnutrition (low weight, not eating, age < 5 years)
 */

const RISK_RULES = {
  highRiskPregnancy: {
    label: 'High-Risk Pregnancy',
    severity: 'critical',
    keywords: ['pregnancy', 'pregnant', 'garbhvati', 'swelling', 'sujan', 'high bp', 'bp high', 'pre-eclampsia', 'preeclampsia', 'bleeding'],
    symptomsMatch: ['high bp', 'swollen feet', 'headache', 'blurred vision', 'swelling'],
    recommendation: 'Immediate referral to district hospital — suspected high-risk pregnancy',
  },
  fever: {
    label: 'Prolonged Fever',
    severity: 'high',
    keywords: ['fever', 'bukhar', 'temperature', '102', '103', '104', 'tez bukhar'],
    symptomsMatch: ['fever', 'high temperature', 'chills', 'body ache'],
    recommendation: 'Refer to PHC within 24 hours for blood tests and evaluation',
  },
  malnutrition: {
    label: 'Malnutrition Risk',
    severity: 'high',
    keywords: ['malnutrition', 'kamzor', 'low weight', 'wajan kam', 'not eating', 'kha nahi', 'weak', 'patla'],
    symptomsMatch: ['low weight', 'not eating', 'weakness', 'underweight'],
    recommendation: 'Refer to PHC for malnutrition screening and nutritional support',
  },
  anemia: {
    label: 'Anemia Risk',
    severity: 'medium',
    keywords: ['anemia', 'khoon ki kami', 'pale', 'dizzy', 'chakkar', 'weakness', 'tiredness'],
    symptomsMatch: ['pale skin', 'dizziness', 'fatigue', 'weakness'],
    recommendation: 'Blood test recommended — possible anemia. Start iron supplements.',
  },
  diabetes: {
    label: 'Diabetes Risk',
    severity: 'medium',
    keywords: ['diabetes', 'sugar', 'madhumeh', 'frequent urination', 'thirst', 'weight loss'],
    symptomsMatch: ['frequent urination', 'excessive thirst', 'sudden weight loss'],
    recommendation: 'Blood sugar test recommended. Schedule follow-up at PHC.',
  },
};

/**
 * Analyze patient data for risk factors
 * @param {Object} patientData - Patient data object
 * @returns {Object} - Risk analysis result
 */
export const analyzeRisk = (patientData) => {
  const { symptoms = [], conditions = [], vitals = {}, age, gender } = patientData;
  const detectedRisks = [];
  let overallSeverity = 'low';
  let overallScore = 0;

  // Combine all text data for keyword matching
  const allText = [
    ...symptoms.map(s => typeof s === 'string' ? s : s.label || ''),
    ...conditions,
    patientData.transcript || '',
    patientData.notes || '',
  ].join(' ').toLowerCase();

  // Check each risk rule
  for (const [riskKey, rule] of Object.entries(RISK_RULES)) {
    const keywordHits = rule.keywords.filter(kw => allText.includes(kw));
    const symptomHits = rule.symptomsMatch.filter(s =>
      allText.includes(s.toLowerCase())
    );

    if (keywordHits.length >= 2 || symptomHits.length >= 1) {
      const score = Math.min(100, (keywordHits.length + symptomHits.length) * 20);
      detectedRisks.push({
        type: riskKey,
        label: rule.label,
        severity: rule.severity,
        score,
        matchedKeywords: keywordHits,
        matchedSymptoms: symptomHits,
        recommendation: rule.recommendation,
      });
    }
  }

  // Check vitals-based risks
  if (vitals.temperature) {
    const temp = parseFloat(vitals.temperature);
    if (temp >= 102) {
      detectedRisks.push({
        type: 'highFever',
        label: 'High Fever',
        severity: 'high',
        score: 70,
        matchedKeywords: [`Temperature: ${vitals.temperature}`],
        matchedSymptoms: [],
        recommendation: 'High fever detected. Refer to PHC for immediate evaluation.',
      });
    }
  }

  if (vitals.bloodPressure) {
    const bp = vitals.bloodPressure.toLowerCase();
    if (bp.includes('high') || bp.includes('elevated') || bp.includes('140') || bp.includes('150') || bp.includes('160')) {
      detectedRisks.push({
        type: 'highBP',
        label: 'Hypertension',
        severity: 'high',
        score: 65,
        matchedKeywords: [`BP: ${vitals.bloodPressure}`],
        matchedSymptoms: [],
        recommendation: 'Elevated blood pressure. Immediate medical attention needed.',
      });
    }
  }

  // Age-based risk amplification
  const ageNum = parseFloat(age);
  if (age && (age.includes('month') || (ageNum && ageNum < 5 && age.includes('year')))) {
    // Child under 5 — amplify malnutrition/fever risks
    detectedRisks.forEach(risk => {
      if (['malnutrition', 'fever', 'highFever'].includes(risk.type)) {
        risk.score = Math.min(100, risk.score + 20);
        risk.severity = 'critical';
        risk.label += ' (Child Under 5)';
      }
    });
  }

  // Calculate overall severity
  if (detectedRisks.length > 0) {
    const maxScore = Math.max(...detectedRisks.map(r => r.score));
    overallScore = maxScore;
    if (detectedRisks.some(r => r.severity === 'critical')) overallSeverity = 'critical';
    else if (detectedRisks.some(r => r.severity === 'high')) overallSeverity = 'high';
    else if (detectedRisks.some(r => r.severity === 'medium')) overallSeverity = 'medium';
  }

  return {
    isHighRisk: overallSeverity === 'high' || overallSeverity === 'critical',
    overallSeverity,
    overallScore,
    risks: detectedRisks,
    riskCount: detectedRisks.length,
    recommendations: detectedRisks.map(r => r.recommendation),
  };
};

/**
 * Batch analyze multiple patients for risk
 * @param {Array} patients - Array of patient data objects
 * @returns {Array} - Array of risk analysis results
 */
export const batchAnalyzeRisk = (patients) => {
  return patients.map(patient => ({
    patientId: patient._id,
    patientName: patient.name,
    ...analyzeRisk(patient),
  }));
};

export default { analyzeRisk, batchAnalyzeRisk };
