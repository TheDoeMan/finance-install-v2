import { useState } from 'react';
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { Direction } from '@/types/finance';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export function CategoryManager() {
  const { categories, addCategory, deleteCategory } = useFinance();
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<Direction>('expense');

  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) {
      toast.error('Please enter a category name');
      return;
    }
    
    if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      toast.error('Category already exists');
      return;
    }

    addCategory(name, newType);
    setNewName('');
    toast.success(`Added "${name}" category`);
  };

  const handleDelete = (id: string, name: string) => {
    deleteCategory(id);
    toast.success(`Deleted "${name}" category`);
  };

  return (
    <div className="grid md:grid-cols-2 gap-8 animate-fade-in">
      {/* Add Category Form */}
      <div className="space-y-6">
        <div className="rounded-xl border bg-card p-6">
          <h3 className="font-display font-semibold text-lg mb-4">Add New Category</h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Category Name</Label>
              <Input
                id="name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Groceries, Rent, Bonus..."
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
            </div>

            <div className="space-y-2">
              <Label>Type</Label>
              <RadioGroup
                value={newType}
                onValueChange={(v) => setNewType(v as Direction)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="income" id="income" />
                  <Label htmlFor="income" className="flex items-center gap-1 cursor-pointer">
                    <TrendingUp className="h-4 w-4 text-income" />
                    Income
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expense" id="expense" />
                  <Label htmlFor="expense" className="flex items-center gap-1 cursor-pointer">
                    <TrendingDown className="h-4 w-4 text-expense" />
                    Expense
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Button onClick={handleAdd} className="w-full gap-2">
              <Plus className="h-4 w-4" />
              Add Category
            </Button>
          </div>
        </div>
      </div>

      {/* Category Lists */}
      <div className="space-y-6">
        {/* Income Categories */}
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-income" />
            <h3 className="font-display font-semibold text-lg">Income Categories</h3>
            <span className="text-sm text-muted-foreground ml-auto">
              {incomeCategories.length} total
            </span>
          </div>
          
          <div className="space-y-2">
            {incomeCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No income categories yet
              </p>
            ) : (
              incomeCategories.map(category => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-income-muted group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDelete(category.id, category.name)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-expense" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Expense Categories */}
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="h-5 w-5 text-expense" />
            <h3 className="font-display font-semibold text-lg">Expense Categories</h3>
            <span className="text-sm text-muted-foreground ml-auto">
              {expenseCategories.length} total
            </span>
          </div>
          
          <div className="space-y-2">
            {expenseCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No expense categories yet
              </p>
            ) : (
              expenseCategories.map(category => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-expense-muted group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDelete(category.id, category.name)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-expense" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
