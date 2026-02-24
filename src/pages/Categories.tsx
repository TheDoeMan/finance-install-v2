import { Layout } from '@/components/layout/Layout';
import { CategoryManager } from '@/components/categories/CategoryManager';

const Categories = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground mt-1">
            Manage income and expense categories
          </p>
        </div>
        
        <CategoryManager />
      </div>
    </Layout>
  );
};

export default Categories;
