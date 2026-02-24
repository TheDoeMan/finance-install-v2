import { useState, useMemo } from 'react';
import { useFinance } from '@/contexts/FinanceContext';
import { Direction } from '@/types/finance';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectLabel, SelectSeparator, SelectGroup } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trash2, ArrowUpDown, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export function TransactionTable() {
  const { transactions, categories, updateTransactions, deleteTransactions, addTransactions } = useFinance();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [filterDirection, setFilterDirection] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteId, setNoteId] = useState<string | null>(null);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [sourceText, setSourceText] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [addDate, setAddDate] = useState('');
  const [addDesc, setAddDesc] = useState('');
  const [addAmount, setAddAmount] = useState('');
  const [addDirection, setAddDirection] = useState<Direction>('expense');
  const [addCategory, setAddCategory] = useState('');
  const [addSource, setAddSource] = useState('');
  const [addNotes, setAddNotes] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDirection, setEditDirection] = useState<Direction>('expense');
  const [editCategory, setEditCategory] = useState('');
  const [editSource, setEditSource] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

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

  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    if (search) {
      const term = search.toLowerCase();
      const numericTerm = search.replace(/[^0-9.-]/g, "");
      const hasNumeric = numericTerm !== "" && !Number.isNaN(Number(numericTerm));
      result = result.filter(t => {
        const descMatch = t.description.toLowerCase().includes(term);
        const catMatch = t.category.toLowerCase().includes(term);
        const amountMatch = hasNumeric
          ? t.amount.toString().includes(numericTerm) || t.amount.toFixed(2).includes(numericTerm)
          : false;
        return descMatch || catMatch || amountMatch;
      });
    }

    if (filterDirection !== 'all') {
      result = result.filter(t => t.direction === filterDirection);
    }

    if (filterCategory !== 'all') {
      result = result.filter(t => t.category === filterCategory);
    }

    if (startDate || endDate) {
      result = result.filter(t => {
        if (startDate && endDate) return t.date >= startDate && t.date <= endDate;
        if (startDate) return t.date >= startDate;
        if (endDate) return t.date <= endDate;
        return true;
      });
    }

    result.sort((a, b) => {
      const modifier = sortOrder === 'asc' ? 1 : -1;
      if (sortBy === 'date') {
        return a.date.localeCompare(b.date) * modifier;
      }
      return (a.amount - b.amount) * modifier;
    });

    return result;
  }, [transactions, search, filterDirection, filterCategory, sortBy, sortOrder, startDate, endDate]);

  const toggleSort = (field: 'date' | 'amount') => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const openNoteDialog = (id: string, current: string) => {
    setNoteId(id);
    setNoteText(current || '');
    setNoteOpen(true);
  };

  const saveNote = () => {
    if (!noteId) return;
    updateTransactions([noteId], { notes: noteText });
    setNoteOpen(false);
    setNoteId(null);
    setNoteText('');
    toast.success('Note saved');
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === filteredTransactions.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filteredTransactions.map(t => t.id)));
    }
  };

  const handleBulkDirection = (direction: Direction) => {
    if (selected.size === 0) {
      toast.error('No transactions selected');
      return;
    }
    updateTransactions(Array.from(selected), { direction, category: '' });
    toast.success(`Updated ${selected.size} transactions to ${direction}`);
  };

  const handleBulkCategory = (category: string) => {
    if (selected.size === 0) {
      toast.error('No transactions selected');
      return;
    }
    updateTransactions(Array.from(selected), { category });
    toast.success(`Categorized ${selected.size} transactions as "${category}"`);
    setSelected(new Set());
  };

  const openSourceDialog = () => {
    if (selected.size === 0) {
      toast.error('No transactions selected');
      return;
    }
    setSourceText('');
    setSourceOpen(true);
  };

  const saveSource = () => {
    if (selected.size === 0) return;
    updateTransactions(Array.from(selected), { source: sourceText });
    setSourceOpen(false);
    setSelected(new Set());
    toast.success('Source updated for selected transactions');
  };

  const resetAdd = () => {
    setAddDate('');
    setAddDesc('');
    setAddAmount('');
    setAddDirection('expense');
    setAddCategory('');
    setAddSource('');
    setAddNotes('');
  };

  const saveAdd = () => {
    const amt = Number(addAmount);
    if (!addDate || !addDesc || !amt || Number.isNaN(amt)) {
      toast.error('Please fill date, description, and a valid amount');
      return;
    }
    addTransactions([
      {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        date: addDate,
        description: addDesc,
        amount: Math.abs(amt),
        direction: addDirection,
        category: addCategory || '',
        source: addSource || 'Manual',
        notes: addNotes || '',
      },
    ]);
    setAddOpen(false);
    resetAdd();
    toast.success('Transaction added');
  };

  const openEdit = (t: typeof transactions[number]) => {
    setEditId(t.id);
    setEditDate(t.date);
    setEditDesc(t.description);
    setEditAmount(String(t.amount));
    setEditDirection(t.direction);
    setEditCategory(t.category || '');
    setEditSource(t.source || '');
    setEditNotes(t.notes || '');
    setEditOpen(true);
  };

  const saveEdit = () => {
    if (!editId) return;
    const amt = Number(editAmount);
    if (!editDate || !editDesc || !amt || Number.isNaN(amt)) {
      toast.error('Please fill date, description, and a valid amount');
      return;
    }
    updateTransactions([editId], {
      date: editDate,
      description: editDesc,
      amount: Math.abs(amt),
      direction: editDirection,
      category: editCategory || '',
      source: editSource || '',
      notes: editNotes || '',
    });
    setEditOpen(false);
    setEditId(null);
    toast.success('Transaction updated');
  };

  const handleDelete = () => {
    if (selected.size === 0) {
      toast.error('No transactions selected');
      return;
    }
    deleteTransactions(Array.from(selected));
    toast.success(`Deleted ${selected.size} transactions`);
    setSelected(new Set());
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <>
    <div className="space-y-4 animate-fade-in">
      {/* Filters */}
      <div className="flex flex-wrap md:flex-nowrap items-end gap-3">
        <Input
          placeholder="Search transactions..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-64 md:w-72"
        />
        <Select value={filterDirection} onValueChange={setFilterDirection}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Direction" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Directions</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(c => (
              <SelectItem key={c.id} value={c.name}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex-1" />
        <div className="flex items-end gap-3">
          <div className="space-y-2">
            <Label className="text-xs font-semibold mb-1">Start Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-48 justify-start gap-2">
                  <CalendarIcon className="h-4 w-4 opacity-70" />
                  {startDate ? format(fromYMD(startDate), 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0">
                <Calendar
                  mode="single"
                  selected={startDate ? fromYMD(startDate) : undefined}
                  onSelect={(d) => d && setStartDate(toYMD(d))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold mb-1">End Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-48 justify-start gap-2">
                  <CalendarIcon className="h-4 w-4 opacity-70" />
                  {endDate ? format(fromYMD(endDate), 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0">
                <Calendar
                  mode="single"
                  selected={endDate ? fromYMD(endDate) : undefined}
                  onSelect={(d) => d && setEndDate(toYMD(d))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <Button onClick={() => setAddOpen(true)} className="gradient-primary">Add Transaction</Button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 p-4 rounded-lg bg-accent animate-scale-in">
          <span className="text-sm font-medium">
            {selected.size} selected
          </span>
          <div className="h-4 w-px bg-border" />
          <Button size="sm" variant="outline" onClick={() => handleBulkDirection('income')}>
            Mark as Income
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulkDirection('expense')}>
            Mark as Expense
          </Button>
          <div className="h-4 w-px bg-border" />
          <Select onValueChange={handleBulkCategory}>
            <SelectTrigger className="w-48 h-8">
              <SelectValue placeholder="Assign Category" />
            </SelectTrigger>
          <SelectContent>
              <SelectGroup>
                <SelectLabel>Income Categories</SelectLabel>
                {incomeCategories.map(c => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Expense Categories</SelectLabel>
                {expenseCategories.map(c => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectGroup>
          </SelectContent>
          </Select>
          <Button size="sm" variant="outline" onClick={openSourceDialog}>
            Set Source
          </Button>
          <div className="flex-1" />
          <Button size="sm" variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selected.size === filteredTransactions.length && filteredTransactions.length > 0}
                  onCheckedChange={toggleSelectAll}
                />
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 -ml-3"
                  onClick={() => toggleSort('date')}
                >
                  Date
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead>Description</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 -ml-3"
                  onClick={() => toggleSort('amount')}
                >
                  Amount
                  <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead>Direction</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                  No transactions found
                </TableCell>
              </TableRow>
            ) : (
              filteredTransactions.map(transaction => (
                <TableRow
                  key={transaction.id}
                  className={cn(
                    'transition-colors',
                    selected.has(transaction.id) && 'bg-accent'
                  )}
                >
                  <TableCell>
                    <Checkbox
                      checked={selected.has(transaction.id)}
                      onCheckedChange={() => toggleSelect(transaction.id)}
                    />
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {transaction.date}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {transaction.description}
                  </TableCell>
                  <TableCell className={cn(
                    'font-medium',
                    transaction.direction === 'income' ? 'text-income' : 'text-expense'
                  )}>
                    {formatCurrency(transaction.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={transaction.direction === 'income' ? 'default' : 'destructive'}
                      className={cn(
                        transaction.direction === 'income'
                          ? 'bg-income/10 text-income hover:bg-income/20'
                          : 'bg-expense/10 text-expense hover:bg-expense/20'
                      )}
                    >
                      {transaction.direction}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {transaction.category ? (
                      <Badge variant="outline">{transaction.category}</Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {transaction.source || '—'}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm truncate max-w-[12rem]">{transaction.notes || '—'}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(transaction)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => openNoteDialog(transaction.id, transaction.notes)}>
                        Note
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-muted-foreground">
        Showing {filteredTransactions.length} of {transactions.length} transactions
      </p>
    </div>
    <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Note</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <Label htmlFor="note">Notes</Label>
          <Textarea id="note" value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Add details for this transaction" />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setNoteOpen(false)}>Cancel</Button>
          <Button onClick={saveNote} className="gradient-primary">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <Dialog open={editOpen} onOpenChange={setEditOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start">
                  {editDate ? format(fromYMD(editDate), 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0">
                <Calendar
                  mode="single"
                  selected={editDate ? fromYMD(editDate) : undefined}
                  onSelect={(d) => d && setEditDate(toYMD(d))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="grid gap-2">
            <Label>Description</Label>
            <Input value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Amount</Label>
            <Input type="number" step="0.01" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Direction</Label>
            <Select value={editDirection} onValueChange={(v) => setEditDirection(v as Direction)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose direction" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Category</Label>
            <Select value={editCategory} onValueChange={setEditCategory}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Income</SelectLabel>
                  {incomeCategories.map(c => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>Expense</SelectLabel>
                  {expenseCategories.map(c => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Source</Label>
            <Input value={editSource} onChange={(e) => setEditSource(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Notes</Label>
            <Textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button onClick={saveEdit} className="gradient-primary">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <Dialog open={addOpen} onOpenChange={setAddOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start">
                  {addDate ? format(fromYMD(addDate), 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0">
                <Calendar
                  mode="single"
                  selected={addDate ? fromYMD(addDate) : undefined}
                  onSelect={(d) => d && setAddDate(toYMD(d))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="grid gap-2">
            <Label>Description</Label>
            <Input value={addDesc} onChange={(e) => setAddDesc(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Amount</Label>
            <Input type="number" step="0.01" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Direction</Label>
            <Select value={addDirection} onValueChange={(v) => setAddDirection(v as Direction)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose direction" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Category</Label>
            <Select value={addCategory} onValueChange={setAddCategory}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Income</SelectLabel>
                  {incomeCategories.map(c => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>Expense</SelectLabel>
                  {expenseCategories.map(c => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Source</Label>
            <Input value={addSource} onChange={(e) => setAddSource(e.target.value)} placeholder="e.g., Manual" />
          </div>
          <div className="grid gap-2">
            <Label>Notes</Label>
            <Textarea value={addNotes} onChange={(e) => setAddNotes(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button onClick={saveAdd} className="gradient-primary">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <Dialog open={sourceOpen} onOpenChange={setSourceOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Source for Selected</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <Label htmlFor="source">Source</Label>
          <Input id="source" value={sourceText} onChange={e => setSourceText(e.target.value)} placeholder="e.g., Bank name or importer" />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setSourceOpen(false)}>Cancel</Button>
          <Button onClick={saveSource} className="gradient-primary">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
