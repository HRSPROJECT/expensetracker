import { type Category, type InsertCategory, type Transaction, type InsertTransaction, type Budget, type InsertBudget, type IncomeStream, type InsertIncomeStream } from "@shared/schema";

interface ILocalStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Transactions
  getTransactions(): Promise<Transaction[]>;
  getTransactionById(id: string): Promise<Transaction | undefined>;
  getTransactionsByCategory(categoryId: string): Promise<Transaction[]>;
  getTransactionsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;

  // Budgets
  getBudgets(): Promise<Budget[]>;
  getBudgetById(id: string): Promise<Budget | undefined>;
  getBudgetByCategory(categoryId: string): Promise<Budget | undefined>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(id: string, budget: Partial<InsertBudget>): Promise<Budget | undefined>;
  deleteBudget(id: string): Promise<boolean>;

  // Income Streams
  getIncomeStreams(): Promise<IncomeStream[]>;
  getIncomeStreamById(id: string): Promise<IncomeStream | undefined>;
  createIncomeStream(incomeStream: InsertIncomeStream): Promise<IncomeStream>;
  updateIncomeStream(id: string, incomeStream: Partial<InsertIncomeStream>): Promise<IncomeStream | undefined>;
  deleteIncomeStream(id: string): Promise<boolean>;

  // Data management
  exportData(): string;
  importData(data: string): Promise<void>;
  clearAllData(): Promise<void>;
}

const STORAGE_KEYS = {
  categories: 'expense-tracker-categories',
  transactions: 'expense-tracker-transactions',
  budgets: 'expense-tracker-budgets',
  incomeStreams: 'expense-tracker-income-streams',
  initialized: 'expense-tracker-initialized'
};

class LocalStorageAdapter implements ILocalStorage {
  constructor() {
    this.initializeDefaultData();
  }

  private generateId(): string {
    return crypto.randomUUID();
  }

  private getStorageData<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error reading from localStorage key ${key}:`, error);
      return [];
    }
  }

  private setStorageData<T>(key: string, data: T[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error writing to localStorage key ${key}:`, error);
    }
  }

  private initializeDefaultData(): void {
    const isInitialized = localStorage.getItem(STORAGE_KEYS.initialized);
    if (!isInitialized) {
      const defaultCategories: Category[] = [
        { id: this.generateId(), name: "Food & Dining", icon: "utensils", color: "hsl(0, 85%, 60%)", isDefault: true },
        { id: this.generateId(), name: "Transportation", icon: "car", color: "hsl(210, 100%, 50%)", isDefault: true },
        { id: this.generateId(), name: "Entertainment", icon: "film", color: "hsl(280, 65%, 60%)", isDefault: true },
        { id: this.generateId(), name: "Shopping", icon: "shopping-bag", color: "hsl(35, 90%, 55%)", isDefault: true },
        { id: this.generateId(), name: "Bills & Utilities", icon: "zap", color: "hsl(160, 60%, 45%)", isDefault: true },
        { id: this.generateId(), name: "Healthcare", icon: "heart", color: "hsl(340, 65%, 60%)", isDefault: true },
        { id: this.generateId(), name: "Income", icon: "dollar-sign", color: "hsl(160, 60%, 45%)", isDefault: true },
        { id: this.generateId(), name: "Other", icon: "more-horizontal", color: "hsl(220, 5%, 45%)", isDefault: true },
      ];

      this.setStorageData(STORAGE_KEYS.categories, defaultCategories);
      this.setStorageData(STORAGE_KEYS.transactions, []);
      this.setStorageData(STORAGE_KEYS.budgets, []);
      this.setStorageData(STORAGE_KEYS.incomeStreams, []);
      localStorage.setItem(STORAGE_KEYS.initialized, 'true');
    }
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return this.getStorageData<Category>(STORAGE_KEYS.categories);
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const categories = this.getStorageData<Category>(STORAGE_KEYS.categories);
    return categories.find(cat => cat.id === id);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const categories = this.getStorageData<Category>(STORAGE_KEYS.categories);
    const category: Category = {
      ...insertCategory,
      id: this.generateId(),
      isDefault: insertCategory.isDefault ?? false
    };
    categories.push(category);
    this.setStorageData(STORAGE_KEYS.categories, categories);
    return category;
  }

  async updateCategory(id: string, updateData: Partial<InsertCategory>): Promise<Category | undefined> {
    const categories = this.getStorageData<Category>(STORAGE_KEYS.categories);
    const index = categories.findIndex(cat => cat.id === id);
    if (index === -1) return undefined;
    
    categories[index] = { ...categories[index], ...updateData };
    this.setStorageData(STORAGE_KEYS.categories, categories);
    return categories[index];
  }

  async deleteCategory(id: string): Promise<boolean> {
    const categories = this.getStorageData<Category>(STORAGE_KEYS.categories);
    const initialLength = categories.length;
    const filtered = categories.filter(cat => cat.id !== id);
    
    if (filtered.length < initialLength) {
      this.setStorageData(STORAGE_KEYS.categories, filtered);
      return true;
    }
    return false;
  }

  // Transactions
  async getTransactions(): Promise<Transaction[]> {
    const transactions = this.getStorageData<Transaction>(STORAGE_KEYS.transactions);
    return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getTransactionById(id: string): Promise<Transaction | undefined> {
    const transactions = this.getStorageData<Transaction>(STORAGE_KEYS.transactions);
    return transactions.find(t => t.id === id);
  }

  async getTransactionsByCategory(categoryId: string): Promise<Transaction[]> {
    const transactions = this.getStorageData<Transaction>(STORAGE_KEYS.transactions);
    return transactions
      .filter(t => t.categoryId === categoryId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getTransactionsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]> {
    const transactions = this.getStorageData<Transaction>(STORAGE_KEYS.transactions);
    return transactions
      .filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= startDate && transactionDate <= endDate;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const transactions = this.getStorageData<Transaction>(STORAGE_KEYS.transactions);
    const transaction: Transaction = {
      ...insertTransaction,
      id: this.generateId(),
      amount: insertTransaction.amount.toString(),
      type: insertTransaction.type as "income" | "expense",
      createdAt: new Date()
    };
    transactions.push(transaction);
    this.setStorageData(STORAGE_KEYS.transactions, transactions);
    return transaction;
  }

  async updateTransaction(id: string, updateData: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const transactions = this.getStorageData<Transaction>(STORAGE_KEYS.transactions);
    const index = transactions.findIndex(t => t.id === id);
    if (index === -1) return undefined;
    
    transactions[index] = {
      ...transactions[index],
      ...updateData,
      amount: updateData.amount ? updateData.amount.toString() : transactions[index].amount,
      type: updateData.type ? updateData.type as "income" | "expense" : transactions[index].type
    };
    this.setStorageData(STORAGE_KEYS.transactions, transactions);
    return transactions[index];
  }

  async deleteTransaction(id: string): Promise<boolean> {
    const transactions = this.getStorageData<Transaction>(STORAGE_KEYS.transactions);
    const initialLength = transactions.length;
    const filtered = transactions.filter(t => t.id !== id);
    
    if (filtered.length < initialLength) {
      this.setStorageData(STORAGE_KEYS.transactions, filtered);
      return true;
    }
    return false;
  }

  // Budgets
  async getBudgets(): Promise<Budget[]> {
    return this.getStorageData<Budget>(STORAGE_KEYS.budgets);
  }

  async getBudgetById(id: string): Promise<Budget | undefined> {
    const budgets = this.getStorageData<Budget>(STORAGE_KEYS.budgets);
    return budgets.find(b => b.id === id);
  }

  async getBudgetByCategory(categoryId: string): Promise<Budget | undefined> {
    const budgets = this.getStorageData<Budget>(STORAGE_KEYS.budgets);
    return budgets.find(b => b.categoryId === categoryId);
  }

  async createBudget(insertBudget: InsertBudget): Promise<Budget> {
    const budgets = this.getStorageData<Budget>(STORAGE_KEYS.budgets);
    const budget: Budget = {
      ...insertBudget,
      id: this.generateId(),
      amount: insertBudget.amount.toString(),
      period: insertBudget.period ?? "monthly"
    };
    budgets.push(budget);
    this.setStorageData(STORAGE_KEYS.budgets, budgets);
    return budget;
  }

  async updateBudget(id: string, updateData: Partial<InsertBudget>): Promise<Budget | undefined> {
    const budgets = this.getStorageData<Budget>(STORAGE_KEYS.budgets);
    const index = budgets.findIndex(b => b.id === id);
    if (index === -1) return undefined;
    
    budgets[index] = {
      ...budgets[index],
      ...updateData,
      amount: updateData.amount ? updateData.amount.toString() : budgets[index].amount,
      period: updateData.period ? updateData.period as "monthly" | "weekly" | "yearly" : budgets[index].period
    };
    this.setStorageData(STORAGE_KEYS.budgets, budgets);
    return budgets[index];
  }

  async deleteBudget(id: string): Promise<boolean> {
    const budgets = this.getStorageData<Budget>(STORAGE_KEYS.budgets);
    const initialLength = budgets.length;
    const filtered = budgets.filter(b => b.id !== id);
    
    if (filtered.length < initialLength) {
      this.setStorageData(STORAGE_KEYS.budgets, filtered);
      return true;
    }
    return false;
  }

  // Income Streams
  async getIncomeStreams(): Promise<IncomeStream[]> {
    return this.getStorageData<IncomeStream>(STORAGE_KEYS.incomeStreams);
  }

  async getIncomeStreamById(id: string): Promise<IncomeStream | undefined> {
    const incomeStreams = this.getStorageData<IncomeStream>(STORAGE_KEYS.incomeStreams);
    return incomeStreams.find(is => is.id === id);
  }

  async createIncomeStream(insertIncomeStream: InsertIncomeStream): Promise<IncomeStream> {
    const incomeStreams = this.getStorageData<IncomeStream>(STORAGE_KEYS.incomeStreams);
    const incomeStream: IncomeStream = {
      ...insertIncomeStream,
      id: this.generateId(),
      amount: insertIncomeStream.amount.toString(),
      frequency: insertIncomeStream.frequency as "monthly" | "weekly" | "yearly" | "bi-weekly",
      isActive: insertIncomeStream.isActive ?? true
    };
    incomeStreams.push(incomeStream);
    this.setStorageData(STORAGE_KEYS.incomeStreams, incomeStreams);
    return incomeStream;
  }

  async updateIncomeStream(id: string, updateData: Partial<InsertIncomeStream>): Promise<IncomeStream | undefined> {
    const incomeStreams = this.getStorageData<IncomeStream>(STORAGE_KEYS.incomeStreams);
    const index = incomeStreams.findIndex(is => is.id === id);
    if (index === -1) return undefined;
    
    incomeStreams[index] = {
      ...incomeStreams[index],
      ...updateData,
      amount: updateData.amount ? updateData.amount.toString() : incomeStreams[index].amount,
      frequency: updateData.frequency ? updateData.frequency as "monthly" | "weekly" | "yearly" | "bi-weekly" : incomeStreams[index].frequency
    };
    this.setStorageData(STORAGE_KEYS.incomeStreams, incomeStreams);
    return incomeStreams[index];
  }

  async deleteIncomeStream(id: string): Promise<boolean> {
    const incomeStreams = this.getStorageData<IncomeStream>(STORAGE_KEYS.incomeStreams);
    const initialLength = incomeStreams.length;
    const filtered = incomeStreams.filter(is => is.id !== id);
    
    if (filtered.length < initialLength) {
      this.setStorageData(STORAGE_KEYS.incomeStreams, filtered);
      return true;
    }
    return false;
  }

  // Data management
  exportData(): string {
    const data = {
      categories: this.getStorageData<Category>(STORAGE_KEYS.categories),
      transactions: this.getStorageData<Transaction>(STORAGE_KEYS.transactions),
      budgets: this.getStorageData<Budget>(STORAGE_KEYS.budgets),
      incomeStreams: this.getStorageData<IncomeStream>(STORAGE_KEYS.incomeStreams),
      exportDate: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  async importData(dataString: string): Promise<void> {
    try {
      const data = JSON.parse(dataString);
      
      if (data.categories) {
        this.setStorageData(STORAGE_KEYS.categories, data.categories);
      }
      if (data.transactions) {
        this.setStorageData(STORAGE_KEYS.transactions, data.transactions);
      }
      if (data.budgets) {
        this.setStorageData(STORAGE_KEYS.budgets, data.budgets);
      }
      if (data.incomeStreams) {
        this.setStorageData(STORAGE_KEYS.incomeStreams, data.incomeStreams);
      }
    } catch (error) {
      throw new Error('Invalid data format for import');
    }
  }

  async clearAllData(): Promise<void> {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    this.initializeDefaultData();
  }
}

export const localStorageAdapter = new LocalStorageAdapter();