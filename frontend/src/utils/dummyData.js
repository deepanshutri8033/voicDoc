// Dummy data for VoiceDoc AI
export const currentUser = {
  name: 'Meena Devi',
  initials: 'MD',
  role: 'ASHA Worker',
  village: 'Rampur',
  phone: '+91 98765 43210',
  photo: null,
  district: 'Lucknow',
  state: 'Uttar Pradesh',
  phcName: 'PHC Rampur',
  supervisorName: 'Dr. Sharma',
  joinedDate: '2023-01-15',
  totalVisits: 1284,
  patientsRegistered: 342,
};

export const dashboardStats = {
  visitsToday: 24,
  alertsSent: 3,
  thisMonth: 142,
  pendingFollowups: 8,
  highRiskPatients: 5,
  totalVillages: 4,
};

export const recentVisits = [
  {
    id: 1,
    patientName: 'Sunita ke bacche',
    condition: 'Bukhar',
    duration: '3 din',
    type: 'Emergency sent',
    time: '2h ago',
    severity: 'high',
  },
  {
    id: 2,
    patientName: 'Radha Devi',
    condition: 'Pregnancy',
    duration: '7 month',
    type: 'Routine',
    time: '4h ago',
    severity: 'medium',
  },
  {
    id: 3,
    patientName: 'Ramesh Kumar',
    condition: 'BP High',
    duration: '2 weeks',
    type: 'Follow-up',
    time: '5h ago',
    severity: 'medium',
  },
  {
    id: 4,
    patientName: 'Kamla Bai',
    condition: 'Diabetes',
    duration: '1 year',
    type: 'Routine',
    time: 'Yesterday',
    severity: 'low',
  },
  {
    id: 5,
    patientName: 'Geeta Devi',
    condition: 'Malnutrition (child)',
    duration: '5 months',
    type: 'Emergency sent',
    time: 'Yesterday',
    severity: 'high',
  },
];

export const riskAlerts = [
  {
    id: 1,
    patientName: 'Sunita ka Baccha',
    age: '8 months',
    gender: 'Male',
    severity: 'high',
    symptoms: ['Fever · 3 days', 'Low weight', 'Not eating'],
    recommendation: 'Refer to PHC for malnutrition screening within 24 hours',
    doctor: 'Dr. Sharma, PHC Rampur',
    status: 'pending',
    timestamp: '2h ago',
  },
  {
    id: 2,
    patientName: 'Geeta Devi',
    age: '28 years',
    gender: 'Female',
    severity: 'high',
    symptoms: ['High BP', 'Swollen feet', 'Headache'],
    recommendation: 'Immediate referral — suspected pre-eclampsia',
    doctor: 'Dr. Verma, District Hospital',
    status: 'sent',
    timestamp: '5h ago',
  },
  {
    id: 3,
    patientName: 'Ramesh Kumar',
    age: '55 years',
    gender: 'Male',
    severity: 'medium',
    symptoms: ['Chest pain', 'Shortness of breath'],
    recommendation: 'Schedule ECG at PHC within 48 hours',
    doctor: 'Dr. Sharma, PHC Rampur',
    status: 'acknowledged',
    timestamp: 'Yesterday',
  },
];

export const notifications = [
  { id: 1, type: 'alert', title: 'Emergency Alert Sent', message: 'Alert for Sunita ka Baccha sent to Dr. Sharma', time: '2h ago', read: false },
  { id: 2, type: 'followup', title: 'Follow-up Reminder', message: 'Radha Devi pregnancy checkup due tomorrow', time: '3h ago', read: false },
  { id: 3, type: 'system', title: 'Data Synced', message: 'All offline records synced successfully', time: '5h ago', read: true },
  { id: 4, type: 'alert', title: 'Risk Detected', message: 'Geeta Devi flagged for pre-eclampsia risk', time: 'Yesterday', read: true },
  { id: 5, type: 'followup', title: 'Vaccination Due', message: 'Kamla Bai ka baccha — Polio dose 3 pending', time: 'Yesterday', read: true },
  { id: 6, type: 'system', title: 'App Updated', message: 'VoiceDoc AI v2.1 installed successfully', time: '2 days ago', read: true },
];

export const villageHealthData = {
  villages: [
    { name: 'Rampur', population: 1250, registeredPatients: 142, highRisk: 8, healthScore: 78 },
    { name: 'Lakshmipur', population: 980, registeredPatients: 98, highRisk: 5, healthScore: 82 },
    { name: 'Govindpur', population: 1540, registeredPatients: 167, highRisk: 12, healthScore: 71 },
    { name: 'Chandanpur', population: 620, registeredPatients: 58, highRisk: 3, healthScore: 88 },
  ],
  diseases: [
    { name: 'Malnutrition', count: 45, percentage: 28 },
    { name: 'Anemia', count: 38, percentage: 24 },
    { name: 'Hypertension', count: 28, percentage: 18 },
    { name: 'Diabetes', count: 22, percentage: 14 },
    { name: 'Maternal Risk', count: 15, percentage: 10 },
    { name: 'Other', count: 10, percentage: 6 },
  ],
  monthlyVisits: [
    { month: 'Oct', visits: 98 },
    { month: 'Nov', visits: 112 },
    { month: 'Dec', visits: 89 },
    { month: 'Jan', visits: 134 },
    { month: 'Feb', visits: 121 },
    { month: 'Mar', visits: 142 },
  ],
};

export const aiExtractedData = {
  transcript: 'Sunita ka baccha, 8 mahine ka ladka hai. Teen din se bukhar hai, 102 degree. Kuch kha nahi raha. Wajan bhi kam lag raha hai. Bahut kamzor hai.',
  patient: { name: 'Sunita ka Baccha', age: '8 months', gender: 'Male' },
  symptoms: [
    { label: 'Fever · 3 days', icon: '🌡️' },
    { label: 'Low weight', icon: '⚖️' },
    { label: 'Not eating', icon: '🍼' },
  ],
  severity: 'medium',
  severityScore: 65,
  recommendation: 'Refer to PHC for malnutrition screening within 24 hours',
  doctor: 'Dr. Sharma, PHC Rampur',
  vitals: { temperature: '102°F', weight: '5.2 kg (below normal)', heartRate: '—' },
};

export const patientMapLocations = [
  { id: 1, name: 'Sunita ke bacche', lat: 26.8467, lng: 80.9462, severity: 'high', condition: 'Bukhar + Malnutrition' },
  { id: 2, name: 'Radha Devi', lat: 26.8512, lng: 80.9501, severity: 'medium', condition: 'Pregnancy 7 month' },
  { id: 3, name: 'Ramesh Kumar', lat: 26.8398, lng: 80.9423, severity: 'medium', condition: 'BP High' },
  { id: 4, name: 'Kamla Bai', lat: 26.8445, lng: 80.9478, severity: 'low', condition: 'Diabetes' },
  { id: 5, name: 'Geeta Devi', lat: 26.8489, lng: 80.9445, severity: 'high', condition: 'Pre-eclampsia risk' },
];

export const supervisorData = {
  ashaWorkers: [
    { name: 'Meena Devi', village: 'Rampur', visitsToday: 24, alertsSent: 3, performance: 92 },
    { name: 'Sita Kumari', village: 'Lakshmipur', visitsToday: 18, alertsSent: 1, performance: 85 },
    { name: 'Priya Singh', village: 'Govindpur', visitsToday: 21, alertsSent: 4, performance: 88 },
    { name: 'Rani Devi', village: 'Chandanpur', visitsToday: 15, alertsSent: 0, performance: 78 },
  ],
  overallStats: {
    totalVisitsToday: 78,
    totalAlerts: 8,
    avgPerformance: 86,
    activeWorkers: 4,
    coveredPopulation: 4390,
  },
};
