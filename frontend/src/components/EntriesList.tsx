import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Trash2 } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import type { Entry } from '../types';

interface EntriesListProps {
  entries: Entry[];
  onDeleteEntry: (id: string) => void;
}

export function EntriesList({ entries, onDeleteEntry }: EntriesListProps) {
  return (
    <Card className="bg-zinc-900/50 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center justify-between">
          <span>Lançamentos do Mês</span>
          <span className="text-sm font-normal text-zinc-400">{entries.length} itens</span>
        </CardTitle>
        <p className="text-sm text-zinc-400">Lista de todas as despesas registradas</p>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">
            <p>Nenhum lançamento encontrado para este mês.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-700">
                  <TableHead className="text-zinc-300">Categoria</TableHead>
                  <TableHead className="text-zinc-300">Valor</TableHead>
                  <TableHead className="text-zinc-300">Descrição</TableHead>
                  <TableHead className="text-zinc-300 w-20">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-white">{entry.category}</TableCell>
                    <TableCell className="text-white">{formatCurrency(entry.amount)}</TableCell>
                    <TableCell className="text-zinc-300">{entry.description || '-'}</TableCell>
                    <TableCell>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Delete button clicked for entry:', entry.id);
                          onDeleteEntry(entry.id);
                        }}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                        title="Excluir lançamento"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}