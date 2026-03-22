import { Button } from '../components/ui/button';
import { Download, Upload } from 'lucide-react';

interface DashboardActionsProps {
  onImport: (file: File) => void;
  onExport: () => void;
}

export function DashboardActions({ onImport, onExport }: DashboardActionsProps) {
  return (
    <div className="bg-zinc-900/50 rounded-lg p-6 border border-zinc-800">
      <h3 className="text-lg font-semibold mb-4 text-white">Importar / Exportar Dados</h3>
      <div className="flex flex-col sm:flex-row gap-3">
        <label className="flex-1 flex cursor-pointer items-center justify-center gap-3 rounded-lg border-2 border-dashed border-zinc-600 p-4 text-sm text-zinc-300 hover:border-zinc-500 hover:bg-zinc-800/50 transition-colors">
          <Upload className="h-5 w-5" />
          <span>Importar CSV</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImport(file);
              }
            }}
          />
        </label>
        <Button
          variant="outline"
          onClick={onExport}
          className="flex-1 flex items-center justify-center gap-3 h-auto p-4"
        >
          <Download className="h-5 w-5" />
          <span>Exportar CSV</span>
        </Button>
      </div>
    </div>
  );
}