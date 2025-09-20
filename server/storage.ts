import { type Category, type InsertCategory, type Transaction, type InsertTransaction, type Budget, type InsertBudget, type IncomeStream, type InsertIncomeStream } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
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
}

export class MemStorage implements IStorage {
  private categories: Map<string, Category>;
  private transactions: Map<string, Transaction>;
  private budgets: Map<string, Budget>;
  private incomeStreams: Map<string, IncomeStream>;

  constructor() {
    this.categories = new Map();
    this.transactions = new Map();
    this.budgets = new Map();
    this.incomeStreams = new Map();
    this.initializeDefaultCategories();
  }

  private initializeDefaultCategories() {
    const defaultCategories: InsertCategory[] = [
      { name: "Food & Dining", icon: "utensils", color: "hsl(0 85% 60%)", isDefault: true },
      { name: "Transportation", icon: "car", color: "hsl(210 100% 50%)", isDefault: true },
      { name: "Entertainment", icon: "film", color: "hsl(280 65% 60%)", isDefault: true },
      { name: "Shopping", icon: "shopping-bag", color: "hsl(35 90% 55%)", isDefault: true },
      { name: "Bills & Utilities", icon: "zap", color: "hsl(160 60% 45%)", isDefault: true },
      { name: "Healthcare", icon: "heart", color: "hsl(340 65% 60%)", isDefault: true },
      { name: "Income", icon: "dollar-sign", color: "hsl(160 60% 45%)", isDefault: true },
      { name: "Other", icon: "more-horizontal", color: "hsl(220 5% 45%)", isDefault: true },
    ];

    defaultCategories.forEach(category => {
      this.createCategory(category);
    });
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { 
      ...insertCategory, 
      id,
      isDefault: insertCategory.isDefault ?? false
    };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const existing = this.categories.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...category };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Transactions
  async getTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getTransactionById(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async getTransactionsByCategory(categoryId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(t => t.categoryId === categoryId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getTransactionsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= startDate && transactionDate <= endDate;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = { 
      ...insertTransaction, 
      id,
      amount: insertTransaction.amount.toString(),
      type: insertTransaction.type as "income" | "expense",
      createdAt: new Date()
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const existing = this.transactions.get(id);
    if (!existing) return undefined;
    
    const updated = { 
      ...existing, 
      ...transaction,
      type: transaction.type ? transaction.type as "income" | "expense" : existing.type
    };
    if (transaction.amount !== undefined) {
      updated.amount = transaction.amount.toString();
    }
    this.transactions.set(id, updated);
    return updated;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    return this.transactions.delete(id);
  }

  // Budgets
  async getBudgets(): Promise<Budget[]> {
    return Array.from(this.budgets.values());
  }

  async getBudgetById(id: string): Promise<Budget | undefined> {
    return this.budgets.get(id);
  }

  async getBudgetByCategory(categoryId: string): Promise<Budget | undefined> {
    return Array.from(this.budgets.values()).find(b => b.categoryId === categoryId);
  }

  async createBudget(insertBudget: InsertBudget): Promise<Budget> {
    const id = randomUUID();
    const budget: Budget = { 
      ...insertBudget, 
      id,
      amount: insertBudget.amount.toString(),
      period: insertBudget.period ?? "monthly"
    };
    this.budgets.set(id, budget);
    return budget;
  }

  async updateBudget(id: string, budget: Partial<InsertBudget>): Promise<Budget | undefined> {
    const existing = this.budgets.get(id);
    if (!existing) return undefined;
    
    const updated = { 
      ...existing, 
      ...budget,
      period: budget.period ? budget.period as "monthly" | "weekly" | "yearly" : existing.period
    };
    if (budget.amount !== undefined) {
      updated.amount = budget.amount.toString();
    }
    this.budgets.set(id, updated);
    return updated;
  }

  async deleteBudget(id: string): Promise<boolean> {
    return this.budgets.delete(id);
  }

  // Income Streams
  async getIncomeStreams(): Promise<IncomeStream[]> {
    return Array.from(this.incomeStreams.values());
  }

  async getIncomeStreamById(id: string): Promise<IncomeStream | undefined> {
    return this.incomeStreams.get(id);
  }

  async createIncomeStream(insertIncomeStream: InsertIncomeStream): Promise<IncomeStream> {
    const id = randomUUID();
    const incomeStream: IncomeStream = { 
      ...insertIncomeStream, 
      id,
      amount: insertIncomeStream.amount.toString(),
      frequency: insertIncomeStream.frequency as "monthly" | "weekly" | "yearly" | "bi-weekly",
      isActive: insertIncomeStream.isActive ?? true
    };
    this.incomeStreams.set(id, incomeStream);
    return incomeStream;
  }

  async updateIncomeStream(id: string, incomeStream: Partial<InsertIncomeStream>): Promise<IncomeStream | undefined> {
    const existing = this.incomeStreams.get(id);
    if (!existing) return undefined;
    
    const updated = { 
      ...existing, 
      ...incomeStream,
      frequency: incomeStream.frequency ? incomeStream.frequency as "monthly" | "weekly" | "yearly" | "bi-weekly" : existing.frequency
    };
    if (incomeStream.amount !== undefined) {
      updated.amount = incomeStream.amount.toString();
    }
    this.incomeStreams.set(id, updated);
    return updated;
  }

  async deleteIncomeStream(id: string): Promise<boolean> {
    return this.incomeStreams.delete(id);
  }
}

export const storage = new MemStorage();
