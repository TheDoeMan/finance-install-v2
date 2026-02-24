import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, Tags, Upload, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useFinance } from '@/contexts/FinanceContext';
import { exportToCSV, exportTransactionsJSON } from '@/lib/finance-store';
import { toast } from 'sonner';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { path: '/categories', label: 'Categories', icon: Tags },
  { path: '/upload', label: 'Upload', icon: Upload },
];

export function Navbar() {
  const location = useLocation();
  const { transactions } = useFinance();
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  const toYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const fromYMD = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  };

  const handleExportRange = () => {
    const hasRange = start && end;
    const data = hasRange
      ? transactions.filter(t => t.date >= start && t.date <= end)
      : transactions;

    if (data.length === 0) {
      toast.error('No transactions to export for selected range');
      return;
    }

    const csv = exportToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const today = new Date().toISOString().slice(0, 10);
    const fileName = hasRange
      ? `FC-${today} from-${start} to-${end}.csv`
      : `FC-${today} from-all to-all.csv`;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
    toast.success('Exported successfully');
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-sm">FC</span>
              </div>
              <span className="font-display font-semibold text-lg">Finance Classifier</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-1">
              {navItems.map(({ path, label, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    location.pathname === path
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
            </div>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Export Master CSV</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div className="grid gap-2">
                  <Label className="font-semibold mb-1">Start date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="justify-start gap-2">
                        <CalendarIcon className="h-4 w-4 opacity-70" />
                        {start ? format(fromYMD(start), 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="p-0">
                      <Calendar
                        mode="single"
                        selected={start ? fromYMD(start) : undefined}
                        onSelect={(d) => d && setStart(toYMD(d))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid gap-2">
                  <Label className="font-semibold mb-1">End date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="justify-start gap-2">
                        <CalendarIcon className="h-4 w-4 opacity-70" />
                        {end ? format(fromYMD(end), 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="p-0">
                      <Calendar
                        mode="single"
                        selected={end ? fromYMD(end) : undefined}
                        onSelect={(d) => d && setEnd(toYMD(d))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <p className="text-xs text-muted-foreground">
                  File name will be formatted like: <code className="bg-muted px-1 py-0.5 rounded">FC-YYYY-MM-DD from-START to-END.csv</code>
                </p>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleExportRange} className="gradient-primary">Export</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (transactions.length === 0) {
                toast.error('No transactions to export');
                return;
              }
              const json = exportTransactionsJSON(transactions);
              const blob = new Blob([json], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              const today = new Date().toISOString().slice(0, 10);
              a.download = `FC-backup-${today}.json`;
              a.click();
              URL.revokeObjectURL(url);
              toast.success('Backup exported');
            }}
            className="ml-2"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </Button>
        </div>
      </div>
    </nav>
  );
}
