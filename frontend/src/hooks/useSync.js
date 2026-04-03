import { useState, useEffect, useCallback, useRef } from 'react';
import { patientAPI, voiceAPI } from '../utils/api';
import { getOfflineData, deleteOfflineData } from '../utils/offlineStorage';

/**
 * Custom hook to manage background synchronization of offline data
 */
export const useSync = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null); // { success: true, count: 5, total: 10 }
  const [pendingCount, setPendingCount] = useState(0);
  const syncInProgress = useRef(false);

  const checkPending = useCallback(async () => {
    const visits = await getOfflineData('pending_visits');
    const recordings = await getOfflineData('pending_recordings');
    setPendingCount(visits.length + recordings.length);
    return visits.length + recordings.length;
  }, []);

  const performSync = useCallback(async () => {
    if (syncInProgress.current || !navigator.onLine) return;

    const totalToSync = await checkPending();
    if (totalToSync === 0) return;

    syncInProgress.current = true;
    setIsSyncing(true);
    setSyncStatus(null);
    let syncCount = 0;

    try {
      // 1. Sync pending visits
      const pendingVisits = await getOfflineData('pending_visits');
      console.log(`📡 Syncing ${pendingVisits.length} pending visits...`);
      
      for (const visit of pendingVisits) {
        try {
          const { patientId, id, ...visitData } = visit;
          
          if (patientId === 'new') {
            // Create new patient first
            const newPatientData = {
              name: visitData.patient_name,
              village: visitData.village || 'Unknown',
              severity: visitData.severity || 'low',
              symptoms: visitData.symptoms || [],
              vitals: visitData.vitals || {},
              visits: [{
                ...visitData,
                date: visitData.date || new Date(),
                notes: visitData.notes || ''
              }],
              lastVisitDate: visitData.date || new Date()
            };
            console.log(`🆕 Creating new patient for offline visit: ${visitData.patient_name}`);
            await patientAPI.create(newPatientData);
          } else {
            // Add visit to existing patient
            console.log(`📝 Adding offline visit to patient ID: ${patientId}`);
            await patientAPI.addVisit(patientId, visitData);
          }
          
          await deleteOfflineData('pending_visits', id);
          syncCount++;
        } catch (err) {
          console.error(`❌ Failed to sync visit for ${visit.patient_name}:`, err.message);
        }
      }

      // 2. Sync pending voice recordings
      const pendingRecordings = await getOfflineData('pending_recordings');
      
      for (const recording of pendingRecordings) {
        try {
          const { blob, language, id } = recording;
          // Process recording
          await voiceAPI.process(blob, language || 'hi');
          await deleteOfflineData('pending_recordings', id);
          syncCount++;
        } catch (err) {
          console.error(`Failed to sync recording ${recording.id}:`, err);
        }
      }

      if (syncCount > 0) {
        setSyncStatus({ success: true, count: syncCount, total: totalToSync });
      }
      await checkPending();
    } catch (error) {
      console.error('Sync process failed:', error);
      setSyncStatus({ success: false, error: error.message });
    } finally {
      setIsSyncing(false);
      syncInProgress.current = false;
    }
  }, [checkPending]);

  // Check for pending items on mount
  useEffect(() => {
    checkPending();
  }, [checkPending]);

  // Trigger sync when coming back online
  useEffect(() => {
    const handleOnline = () => {
      console.log('🌐 Back online, starting sync...');
      performSync();
    };

    const handleOffline = () => {
      console.log('📡 Gone offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Also try sync on mount if online
    if (navigator.onLine) {
      performSync();
    }

    // Polling as a fallback every 30 seconds if online
    const interval = setInterval(() => {
      if (navigator.onLine && !syncInProgress.current) {
        performSync();
      }
    }, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [performSync]);

  return { isSyncing, syncStatus, pendingCount, performSync };
};

export default useSync;
