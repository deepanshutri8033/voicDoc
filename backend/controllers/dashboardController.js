import Patient from '../models/Patient.js';
import Alert from '../models/Alert.js';
import VoiceRecord from '../models/VoiceRecord.js';
import User from '../models/User.js';

// @desc    Get overall dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
export const getStats = async (req, res) => {
  try {
    const villageFilter = req.user.role === 'asha' ? { village: req.user.village } : {};

    // Today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // This month range
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Previous month range
    const lastMonthStart = new Date(monthStart);
    lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
    const lastMonthEnd = new Date(monthStart);

    // Parallel queries for performance
    const [
      totalPatients,
      highRiskPatients,
      todayVisits,
      monthVisits,
      totalVisits,
      pendingAlerts,
      totalAlerts,
      todayRecordings,
      lastMonthVisits,
      lastMonthHighRisk,
    ] = await Promise.all([
      Patient.countDocuments(villageFilter),
      Patient.countDocuments({ ...villageFilter, isHighRisk: true }),
      VoiceRecord.countDocuments({
        ...( req.user.role === 'asha' ? { recordedBy: req.user._id } : {}),
        createdAt: { $gte: today, $lt: tomorrow },
      }),
      VoiceRecord.countDocuments({
        ...( req.user.role === 'asha' ? { recordedBy: req.user._id } : {}),
        createdAt: { $gte: monthStart },
      }),
      VoiceRecord.countDocuments({
        ...( req.user.role === 'asha' ? { recordedBy: req.user._id } : {}),
      }),
      Alert.countDocuments({ ...villageFilter, status: 'pending' }),
      Alert.countDocuments({
        createdAt: { $gte: today, $lt: tomorrow },
      }),
      VoiceRecord.countDocuments({
        ...( req.user.role === 'asha' ? { recordedBy: req.user._id } : {}),
        createdAt: { $gte: today, $lt: tomorrow },
      }),
      // Last month visits
      VoiceRecord.countDocuments({
        ...( req.user.role === 'asha' ? { recordedBy: req.user._id } : {}),
        createdAt: { $gte: lastMonthStart, $lt: lastMonthEnd },
      }),
      // Last month high risk (this is hard to track perfectly without historical snapshot, 
      // so we use a simplified count of patients created last month who are high risk)
      Patient.countDocuments({
        ...villageFilter,
        isHighRisk: true,
        createdAt: { $gte: lastMonthStart, $lt: lastMonthEnd },
      }),
    ]);

    // Severity distribution
    const severityDistribution = await Patient.aggregate([
      { $match: villageFilter },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]);

    // Recent alerts
    const recentAlerts = await Alert.find()
      .populate('patient', 'name severity')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      visitsToday: todayVisits,
      visitsThisMonth: monthVisits,
      totalVisits,
      totalPatients,
      highRiskPatients,
      pendingAlerts,
      alertsToday: totalAlerts,
      recordingsToday: todayRecordings,
      performanceScore: Math.min(100, Math.floor((monthVisits / 20) * 100)), // Example: target of 20 visits/month
      severityDistribution: severityDistribution.reduce(
        (acc, item) => ({ ...acc, [item._id || 'unknown']: item.count }),
        {}
      ),
      recentAlerts,
      // Change percentages for analytics
      statsChange: {
        visits: lastMonthVisits > 0 ? Math.round(((monthVisits - lastMonthVisits) / lastMonthVisits) * 100) : 0,
        highRisk: lastMonthHighRisk > 0 ? Math.round(((highRiskPatients - lastMonthHighRisk) / lastMonthHighRisk) * 100) : 0,
        alerts: -5, // Placeholder for negative trend
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get village-level stats
// @route   GET /api/dashboard/village-stats
// @access  Private
export const getVillageStats = async (req, res) => {
  try {
    // Aggregate stats per village
    const villageStats = await Patient.aggregate([
      {
        $group: {
          _id: '$village',
          totalPatients: { $sum: 1 },
          highRiskCount: {
            $sum: { $cond: ['$isHighRisk', 1, 0] },
          },
          severityBreakdown: {
            $push: '$severity',
          },
        },
      },
      { $sort: { highRiskCount: -1 } },
    ]);

    // Disease/condition distribution
    const conditionDistribution = await Patient.aggregate([
      { $unwind: { path: '$conditions', preserveNullAndEmptyArrays: false } },
      { $group: { _id: '$conditions', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Monthly visit trends (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrends = await VoiceRecord.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          visits: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // ASHA worker performance (admin/doctor only)
    let ashaPerformance = [];
    if (req.user.role !== 'asha') {
      const ashaWorkers = await User.find({ role: 'asha' }).select('name village');
      ashaPerformance = await Promise.all(
        ashaWorkers.map(async (worker) => {
          const patientCount = await Patient.countDocuments({ assignedASHA: worker._id });
          const recordingCount = await VoiceRecord.countDocuments({ recordedBy: worker._id });
          const alertCount = await Alert.countDocuments({ createdBy: worker._id });
          return {
            name: worker.name,
            village: worker.village,
            patientsRegistered: patientCount,
            totalRecordings: recordingCount,
            alertsSent: alertCount,
          };
        })
      );
    }

    res.json({
      villages: villageStats.map(v => ({
        name: v._id || 'Unknown',
        totalPatients: v.totalPatients,
        highRiskCount: v.highRiskCount,
      })),
      conditionDistribution: conditionDistribution.map(c => ({
        name: c._id,
        count: c.count,
      })),
      monthlyTrends: monthlyTrends.map(m => ({
        month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
        visits: m.visits,
      })),
      ashaPerformance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
