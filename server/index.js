import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial = {
      transactions: [],
      categories: [
        { id: '1', name: 'Salary', type: 'income', color: 'hsl(142, 70%, 45%)' },
        { id: '2', name: 'Freelance', type: 'income', color: 'hsl(160, 60%, 45%)' },
        { id: '3', name: 'Investment', type: 'income', color: 'hsl(180, 50%, 45%)' },
        { id: '4', name: 'Other Income', type: 'income', color: 'hsl(200, 60%, 50%)' },
        { id: '5', name: 'Food & Dining', type: 'expense', color: 'hsl(0, 72%, 51%)' },
        { id: '6', name: 'Transportation', type: 'expense', color: 'hsl(20, 70%, 50%)' },
        { id: '7', name: 'Utilities', type: 'expense', color: 'hsl(40, 65%, 50%)' },
        { id: '8', name: 'Entertainment', type: 'expense', color: 'hsl(280, 65%, 55%)' },
        { id: '9', name: 'Shopping', type: 'expense', color: 'hsl(320, 60%, 50%)' },
        { id: '10', name: 'Healthcare', type: 'expense', color: 'hsl(350, 60%, 50%)' },
        { id: '11', name: 'Other Expense', type: 'expense', color: 'hsl(220, 50%, 50%)' },
      ],
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
  }
}

ensureDataFile();

app.get('/store', (req, res) => {
  try {
    const json = fs.readFileSync(DATA_FILE, 'utf8');
    res.json(JSON.parse(json));
  } catch (e) {
    res.status(500).json({ error: 'Failed to read store' });
  }
});

app.post('/store', (req, res) => {
  try {
    const { transactions, categories } = req.body || {};
    if (!Array.isArray(transactions) || !Array.isArray(categories)) {
      return res.status(400).json({ error: 'Invalid payload' });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify({ transactions, categories }, null, 2));
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to write store' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Local data server listening on http://localhost:${PORT}`);
});
