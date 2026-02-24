import { Layout } from '@/components/layout/Layout';
import { CSVUploader } from '@/components/upload/CSVUploader';

const Upload = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h1 className="font-display text-3xl font-bold tracking-tight">Upload Transactions</h1>
          <p className="text-muted-foreground mt-1">
            Import your transactions from a CSV file
          </p>
        </div>
        
        <CSVUploader />
      </div>
    </Layout>
  );
};

export default Upload;
