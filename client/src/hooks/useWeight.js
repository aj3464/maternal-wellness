import { useState, useCallback } from 'react';
import api from '../services/api';

export function useWeight() {
  const [entries,    setEntries]    = useState([]);
  const [chartData,  setChartData]  = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');

  const fetchEntries = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/weight?page=${page}&limit=10`);
      setEntries(res.data.data.entries);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load weight entries');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchChart = useCallback(async () => {
    try {
      const res = await api.get('/weight/chart');
      setChartData(res.data.data.entries);
    } catch {
      // chart failing silently is acceptable
    }
  }, []);

  const addEntry = useCallback(async (payload) => {
    const res = await api.post('/weight', payload);
    return res.data.data.entry;
  }, []);

  const deleteEntry = useCallback(async (id) => {
    await api.delete(`/weight/${id}`);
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
