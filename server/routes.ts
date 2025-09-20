import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTransactionSchema, insertBudgetSchema, insertCategorySchema, insertIncomeStreamSchema } from "@shared/schema";
import multer from "multer";

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const upload = multer({ dest: 'uploads/' });

export async function registerRoutes(app: Express): Promise<Server> {
  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const data = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(data);
      res.status(201).json(category);
    } catch (error) {
      res.status(400).json({ message: "Invalid category data" });
    }
  });

  app.delete("/api/categories/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCategory(req.params.id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ message: "Category not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Transactions
  app.get("/api/transactions", async (req, res) => {
    try {
      const { categoryId, startDate, endDate } = req.query;
      
      let transactions;
      if (categoryId) {
        transactions = await storage.getTransactionsByCategory(categoryId as string);
      } else if (startDate && endDate) {
        transactions = await storage.getTransactionsByDateRange(
          new Date(startDate as string),
          new Date(endDate as string)
        );
      } else {
        transactions = await storage.getTransactions();
      }
      
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const data = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(data);
      res.status(201).json(transaction);
    } catch (error) {
      res.status(400).json({ message: "Invalid transaction data" });
    }
  });

  app.delete("/api/transactions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTransaction(req.params.id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ message: "Transaction not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete transaction" });
    }
  });

  // Budgets
  app.get("/api/budgets", async (req, res) => {
    try {
      const budgets = await storage.getBudgets();
      res.json(budgets);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch budgets" });
    }
  });

  app.post("/api/budgets", async (req, res) => {
    try {
      const data = insertBudgetSchema.parse(req.body);
      const budget = await storage.createBudget(data);
      res.status(201).json(budget);
    } catch (error) {
      res.status(400).json({ message: "Invalid budget data" });
    }
  });

  app.put("/api/budgets/:id", async (req, res) => {
    try {
      const data = insertBudgetSchema.partial().parse(req.body);
      const budget = await storage.updateBudget(req.params.id, data);
      if (budget) {
        res.json(budget);
      } else {
        res.status(404).json({ message: "Budget not found" });
      }
    } catch (error) {
      res.status(400).json({ message: "Invalid budget data" });
    }
  });

  app.delete("/api/budgets/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteBudget(req.params.id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ message: "Budget not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete budget" });
    }
  });

  // Income Streams
  app.get("/api/income-streams", async (req, res) => {
    try {
      const incomeStreams = await storage.getIncomeStreams();
      res.json(incomeStreams);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch income streams" });
    }
  });

  app.post("/api/income-streams", async (req, res) => {
    try {
      const data = insertIncomeStreamSchema.parse(req.body);
      const incomeStream = await storage.createIncomeStream(data);
      res.status(201).json(incomeStream);
    } catch (error) {
      res.status(400).json({ message: "Invalid income stream data" });
    }
  });

  app.delete("/api/income-streams/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteIncomeStream(req.params.id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ message: "Income stream not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete income stream" });
    }
  });

  // Receipt upload
  app.post("/api/receipts/upload", upload.single('receipt'), async (req: MulterRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // TODO: Implement OCR processing with the uploaded file
      // For now, return mock data
      res.json({
        url: `/uploads/${req.file.filename}`,
        extractedData: {
          amount: null,
          description: null,
          merchant: null
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process receipt" });
    }
  });

  // Export data
  app.get("/api/export/csv", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      let transactions;
      if (startDate && endDate) {
        transactions = await storage.getTransactionsByDateRange(
          new Date(startDate as string),
          new Date(endDate as string)
        );
      } else {
        transactions = await storage.getTransactions();
      }

      const csvData = transactions.map(t => ({
        Date: t.date,
        Description: t.description,
        Amount: t.amount,
        Type: t.type,
        Category: t.categoryId
      }));

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
      
      const csvHeader = Object.keys(csvData[0] || {}).join(',');
      const csvRows = csvData.map(row => Object.values(row).join(','));
      const csvString = [csvHeader, ...csvRows].join('\n');
      
      res.send(csvString);
    } catch (error) {
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
