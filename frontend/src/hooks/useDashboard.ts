import { useCallback, useState } from 'react';
import { api } from '../lib/api';
import type { DashboardResponse, MonthDetails, Entry } from '../types';

export function useDashboard() {
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [monthDetails, setMonthDetails] = useState<MonthDetails | null>(null);
  const [yearsSummary, setYearsSummary] = useState<Array<any> | null>(null);

  const loadDashboard = useCallback(async (year: number) => {
    const token = localStorage.getItem('risk-token');
    if (!token) return;
    const data = await api<DashboardResponse>(`/api/dashboard/${year}`, {}, token);
    setDashboard(data);
  }, []);

  const loadMonthDetails = useCallback(async (year: number, month: number) => {
    const token = localStorage.getItem('risk-token');
    if (!token) return;
    const data = await api<MonthDetails>(`/api/month/${year}/${month}`, {}, token);
    setMonthDetails(data);
  }, []);

  const loadYearsSummary = useCallback(async () => {
    const token = localStorage.getItem('risk-token');
    if (!token) return;
    const data = await api<Array<{ year: number; total: number }>>('/api/years/summary', {}, token);
    setYearsSummary(data);
  }, []);

  const addEntry = useCallback(async (year: number, month: number, entry: Omit<Entry, 'id' | 'incurred_at'>) => {
    const token = localStorage.getItem('risk-token');
    if (!token) return;
    await api('/api/entries', {
      method: 'POST',
      body: JSON.stringify({
        year,
        month,
        category: entry.category,
        amount: entry.amount,
        description: entry.description,
      }),
    }, token);
  }, []);

  const deleteEntry = useCallback(async (id: string) => {
    const token = localStorage.getItem('risk-token');
    console.log('Token for delete:', token ? 'present' : 'missing');
    if (!token) {
      console.error('No token found for delete operation');
      throw new Error('Authentication required');
    }
    console.log('Making delete request for entry:', id);
    try {
      const result = await api(`/api/entries/${id}`, { method: 'PATCH' }, token);
      console.log('Delete request completed successfully:', result);
      return result;
    } catch (error) {
      console.error('Delete request failed:', error);
      throw error;
    }
  }, []);

  const toggleMonthClose = useCallback(async (year: number, month: number) => {
    const token = localStorage.getItem('risk-token');
    if (!token) return;
    const currentClosed = monthDetails?.month.is_closed ?? false;
    await api(`/api/month/${year}/${month}/close`, {
      method: 'PUT',
      body: JSON.stringify({ isClosed: !currentClosed }),
    }, token);
  }, [monthDetails]);

  const importCSV = useCallback(async (file: File, year: number, month: number) => {
    const token = localStorage.getItem('risk-token');
    if (!token) return;
    const csvText = await file.text();
    await api('/api/import/csv', {
      method: 'POST',
      body: JSON.stringify({ csvText, fallbackYear: year, fallbackMonth: month }),
    }, token);
  }, []);

  const exportCSV = useCallback(async (year: number, month: number) => {
    const token = localStorage.getItem('risk-token');
    if (!token) return;
    const base = import.meta.env.VITE_API_URL || '';
    const response = await fetch(`${base}/api/export?scope=month&format=csv&year=${year}&month=${month}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) throw new Error('Failed to export');
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risk-${year}-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  return {
    dashboard,
    monthDetails,
    yearsSummary,
    loadDashboard,
    loadMonthDetails,
    loadYearsSummary,
    addEntry,
    deleteEntry,
    toggleMonthClose,
    importCSV,
    exportCSV,
  };
}