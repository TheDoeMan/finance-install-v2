import { Layout } from '@/components/layout/Layout';
import { TransactionTable } from '@/components/transactions/TransactionTable';

const Transactions = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground mt-1">
            View, filter, and categorize your transactions
          </p>
        </div>
        
        <TransactionTable />
      </div>
    </Layout>
  );
};

export default Transactions;
