import { useState, useCallback } from 'react';
import api from '../services/api';

export function useJournal() {
  const [entries,    setEntries]    = useState([]);
  const [chartData,  setChartData]  = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');

  const fetchEntries = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/journal?page=${page}&limit=10`);
      setEntries(res.data.data.entries);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load journal entries');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchChart = useCallback(async () => {
    try {
      const res = await api.get('/journal/mood-chart');
      setChartData(res.data.data.entries);
    } catch {
      // silent
    }
  }, []);

  const addEntry = useCallback(async (content) => {
    const res = await api.post('/journal', { content });
    return res.data.data; // { entry, distressDetected }
  }, []);

  const deleteEntry = useCallback(async (id) => {
    await api.delete(`/journal/${id}`);
  }, []);

  return {
    entries,
    chartData,
    pagination,
    loading,
    error,
    fetchEntries,
    fetchChart,
    addEntry,
    deleteEntry,
  };
}
