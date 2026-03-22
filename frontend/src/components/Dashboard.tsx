import { useState, useEffect } from 'react';
import { MonthSelector } from './MonthSelector';
import { SummaryCards } from './SummaryCards';
import { ChartSection } from './ChartSection';
import { VariationTable } from './VariationTable';
import { AddEntryForm } from './AddEntryForm';
import { EntriesList } from './EntriesList';
import { DashboardActions } from './DashboardActions';
import { OpenMonthsList } from './OpenMonthsList';
import { useDashboard } from '../hooks/useDashboard';
import { useAuth } from '../hooks/useAuth';
import { Button } from './ui/button';
import { LogOut } from 'lucide-react';

export function Dashboard() {
  const { logout } = useAuth();
  const { dashboard, monthDetails, yearsSummary, loadDashboard, loadMonthDetails, loadYearsSummary, addEntry, deleteEntry, toggleMonthClose, importCSV, exportCSV } = useDashboard();

  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  useEffect(() => {
    loadDashboard(year);
  }, [loadDashboard, year]);

  useEffect(() => {
    loadMonthDetails(year, month);
  }, [loadMonthDetails, year, month]);

  const handleAddEntry = async (entry: any) => {
    await addEntry(year, month, entry);
    loadMonthDetails(year, month);
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      console.log('Deleting entry:', id);
      await deleteEntry(id);
      console.log('Entry deleted, reloading data...');
      loadMonthDetails(year, month);
      console.log('Data reloaded');
    } catch (error) {
      console.error('Error deleting entry:', error);
      // You could add a toast notification here
    }
  };

  const handleToggleMonthClose = async () => {
    await toggleMonthClose(year, month);
    loadMonthDetails(year, month);
    loadDashboard(year); // Recalcular summary dos meses fechados
  };

  const handleImport = async (file: File) => {
    await importCSV(file, year, month);
    loadDashboard(year);
    loadMonthDetails(year, month);
  };

  const handleExport = async () => {
    await exportCSV(year, month);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="mx-auto max-w-7xl p-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Controle de Gastos Domésticos</h1>
            <p className="text-zinc-400 mt-1">Sistema de gestão financeira familiar</p>
          </div>
          <Button variant="outline" onClick={logout} className="shrink-0">
            <LogOut className="mr-2 h-4 w-4" /> Sair
          </Button>
        </header>

        {/* Controls Section */}
        <section className="mb-8">
          <MonthSelector
            year={year}
            setYear={setYear}
            month={month}
            setMonth={setMonth}
            monthDetails={monthDetails}
            toggleMonthClose={handleToggleMonthClose}
          />
        </section>

        {/* Summary Cards */}
        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <SummaryCards dashboard={dashboard} />
            <OpenMonthsList dashboard={dashboard} />
          </div>
        </section>

        {/* Analytics Section */}
        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartSection dashboard={dashboard} yearsSummary={yearsSummary} onLoadYearsSummary={loadYearsSummary} />
            <VariationTable dashboard={dashboard} />
          </div>
        </section>

        {/* Management Section */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
          <AddEntryForm onAddEntry={handleAddEntry} />
          <EntriesList entries={monthDetails?.entries || []} onDeleteEntry={handleDeleteEntry} />
        </section>

        {/* Import/Export Section */}
        <section className="mb-8">
          <DashboardActions onImport={handleImport} onExport={handleExport} />
        </section>
      </div>
    </div>
  );
}