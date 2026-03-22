import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Plus } from 'lucide-react';
import { categories } from '../constants/categories';
import type { Entry, Category } from '../types';

interface AddEntryFormProps {
  onAddEntry: (entry: Omit<Entry, 'id' | 'incurred_at'>) => void;
}

export function AddEntryForm({ onAddEntry }: AddEntryFormProps) {
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    amount: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category || !formData.amount) return;

    onAddEntry({
      category: formData.category as Category,
      description: formData.description || null,
      amount: Number(formData.amount),
    });

    setFormData({
      category: '',
      description: '',
      amount: '',
    });
  };

  return (
    <Card className="bg-zinc-900/50 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Novo Lançamento
        </CardTitle>
        <p className="text-sm text-zinc-400">Adicione uma nova despesa ao mês atual</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Categoria</label>
              <Select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
                className="w-full"
              >
                <option value="">Selecione uma categoria</option>
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Valor (R$)</label>
              <Input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
                required
                className="w-full"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Descrição (opcional)</label>
            <Input
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descrição da despesa"
              className="w-full"
            />
          </div>
          <Button type="submit" className="w-full h-12 text-base font-medium">
            <Plus className="mr-2 h-5 w-5" />
            Adicionar Lançamento
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}