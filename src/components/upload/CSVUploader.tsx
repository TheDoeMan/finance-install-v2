import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { parseCSV, importTransactions, parseTransactionsJSON } from '@/lib/finance-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export function CSVUploader() {
  const navigate = useNavigate();
  const { addTransactions, replaceTransactions, addCategory, categories } = useFinance();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<{ date: string; description: string; amount: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState('');
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [jsonCount, setJsonCount] = useState<number>(0);

  const processFile = useCallback((file: File) => {
    setError(null);
    setFile(file);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = parseCSV(text);
        
        if (parsed.length === 0) {
          setError('No valid transactions found. Ensure CSV has columns: date, description, amount');
          setPreview([]);
          return;
        }
        
        setPreview(parsed.slice(0, 5));
        setSourceName(file.name.replace('.csv', ''));
      } catch (err) {
        setError('Failed to parse CSV file');
        setPreview([]);
      }
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'text/csv') {
      processFile(droppedFile);
    } else {
      setError('Please upload a CSV file');
    }
  }, [processFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const handleImport = () => {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsed = parseCSV(text);
      const transactions = importTransactions(parsed, sourceName || 'CSV Import');
      addTransactions(transactions);
      toast.success(`Imported ${transactions.length} transactions`);
      navigate('/transactions');
    };
    reader.readAsText(file);
  };

  const handleJsonFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setJsonFile(f);
    setJsonCount(0);
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const txs = parseTransactionsJSON(text);
        setJsonCount(txs.length);
      } catch {
        toast.error('Invalid JSON backup file');
        setJsonCount(0);
      }
    };
    reader.readAsText(f);
  };

  const handleRestore = () => {
    if (!jsonFile) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const txs = parseTransactionsJSON(text);
        if (txs.length === 0) {
          toast.error('No valid transactions found in backup');
          return;
        }
        replaceTransactions(txs);
        const existingNames = new Set(categories.map(c => c.name));
        const stats: Record<string, { income: number; expense: number }> = {};
        txs.forEach(t => {
          if (!t.category) return;
          const name = t.category;
          if (!stats[name]) stats[name] = { income: 0, expense: 0 };
          if (t.direction === 'income') stats[name].income++;
          else stats[name].expense++;
        });
        Object.entries(stats).forEach(([name, s]) => {
          if (existingNames.has(name)) return;
          const dir = s.expense >= s.income ? 'expense' : 'income';
          addCategory(name, dir);
        });
        toast.success(`Restored ${txs.length} transactions`);
        navigate('/transactions');
      } catch {
        toast.error('Failed to restore from backup');
      }
    };
    reader.readAsText(jsonFile);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Math.abs(amount));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50',
          file && !error && 'border-income bg-income/5'
        )}
      >
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
          id="csv-upload"
        />
        <label htmlFor="csv-upload" className="cursor-pointer">
          <div className="flex flex-col items-center gap-4">
            {file && !error ? (
              <>
                <div className="h-16 w-16 rounded-full bg-income/10 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-income" />
                </div>
                <div>
                  <p className="font-medium text-lg">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {preview.length > 0 ? `${preview.length}+ transactions found` : 'Processing...'}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-lg">Drop your CSV file here</p>
                  <p className="text-sm text-muted-foreground">
                    or click to browse
                  </p>
                </div>
              </>
            )}
          </div>
        </label>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-expense/10 text-expense">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* CSV Format Info */}
      <div className="rounded-lg border bg-card p-4">
        <div className="flex items-start gap-3">
          <FileSpreadsheet className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div>
            <p className="font-medium text-sm">Expected CSV Format</p>
            <p className="text-sm text-muted-foreground mt-1">
              Your CSV should have columns: <code className="bg-muted px-1 py-0.5 rounded text-xs">date</code>,{' '}
              <code className="bg-muted px-1 py-0.5 rounded text-xs">description</code>,{' '}
              <code className="bg-muted px-1 py-0.5 rounded text-xs">amount</code>
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Positive amounts = income, negative = expenses
            </p>
          </div>
        </div>
      </div>

      {/* Preview */}
      {preview.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-display font-semibold">Preview</h3>
          <div className="rounded-lg border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Date</th>
                  <th className="px-4 py-2 text-left font-medium">Description</th>
                  <th className="px-4 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="px-4 py-2 font-mono text-xs">{row.date}</td>
                    <td className="px-4 py-2">{row.description}</td>
                    <td className={cn(
                      'px-4 py-2 text-right font-medium',
                      row.amount >= 0 ? 'text-income' : 'text-expense'
                    )}>
                      {row.amount >= 0 ? '+' : '-'}{formatCurrency(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <Label htmlFor="source">Source Name (optional)</Label>
            <Input
              id="source"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="e.g., Bank of America, Chase..."
            />
          </div>

          <Button onClick={handleImport} className="w-full gradient-primary">
            Import Transactions
          </Button>
        </div>
      )}

      <div className="rounded-lg border bg-card p-4">
        <h3 className="font-display font-semibold mb-2">Restore from Backup (JSON)</h3>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="json">Select JSON backup file</Label>
            <Input id="json" type="file" accept=".json,application/json" onChange={handleJsonFileChange} />
          </div>
          {jsonFile && (
            <p className="text-sm text-muted-foreground">{jsonCount > 0 ? `${jsonCount} transactions detected` : 'Reading file...'}</p>
          )}
          <Button disabled={!jsonFile} onClick={handleRestore} className="w-full gradient-primary">Restore Transactions</Button>
        </div>
      </div>
    </div>
  );
}
