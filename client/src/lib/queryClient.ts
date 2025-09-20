import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { localStorageAdapter } from "./localStorageAdapter";

// Set to true for offline mode using localStorage
const OFFLINE_MODE = true;

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

// Mock Response class for offline mode
class MockResponse {
  ok = true;
  status = 200;
  statusText = "OK";
  
  constructor(private data: any) {}
  
  async json() {
    return this.data;
  }
  
  async text() {
    return JSON.stringify(this.data);
  }
}

// Route API calls to localStorage adapter
async function routeToLocalStorage(method: string, url: string, data?: any): Promise<Response> {
  const path = url.replace('/api', '');
  
  try {
    switch (method.toUpperCase()) {
      case 'GET':
        if (path === '/categories') {
          const result = await localStorageAdapter.getCategories();
          return new MockResponse(result) as any;
        }
        if (path === '/transactions') {
          const result = await localStorageAdapter.getTransactions();
          return new MockResponse(result) as any;
        }
        if (path === '/budgets') {
          const result = await localStorageAdapter.getBudgets();
          return new MockResponse(result) as any;
        }
        if (path === '/income-streams') {
          const result = await localStorageAdapter.getIncomeStreams();
          return new MockResponse(result) as any;
        }
        break;
        
      case 'POST':
        if (path === '/categories') {
          const result = await localStorageAdapter.createCategory(data);
          return new MockResponse(result) as any;
        }
        if (path === '/transactions') {
          const result = await localStorageAdapter.createTransaction(data);
          return new MockResponse(result) as any;
        }
        if (path === '/budgets') {
          const result = await localStorageAdapter.createBudget(data);
          return new MockResponse(result) as any;
        }
        if (path === '/income-streams') {
          const result = await localStorageAdapter.createIncomeStream(data);
          return new MockResponse(result) as any;
        }
        break;
        
      case 'PUT':
        if (path.startsWith('/budgets/')) {
          const id = path.split('/')[2];
          const result = await localStorageAdapter.updateBudget(id, data);
          return new MockResponse(result) as any;
        }
        if (path.startsWith('/transactions/')) {
          const id = path.split('/')[2];
          const result = await localStorageAdapter.updateTransaction(id, data);
          return new MockResponse(result) as any;
        }
        if (path.startsWith('/income-streams/')) {
          const id = path.split('/')[2];
          const result = await localStorageAdapter.updateIncomeStream(id, data);
          return new MockResponse(result) as any;
        }
        break;
        
      case 'DELETE':
        if (path.startsWith('/categories/')) {
          const id = path.split('/')[2];
          await localStorageAdapter.deleteCategory(id);
          return new MockResponse(null) as any;
        }
        if (path.startsWith('/transactions/')) {
          const id = path.split('/')[2];
          await localStorageAdapter.deleteTransaction(id);
          return new MockResponse(null) as any;
        }
        if (path.startsWith('/budgets/')) {
          const id = path.split('/')[2];
          await localStorageAdapter.deleteBudget(id);
          return new MockResponse(null) as any;
        }
        if (path.startsWith('/income-streams/')) {
          const id = path.split('/')[2];
          await localStorageAdapter.deleteIncomeStream(id);
          return new MockResponse(null) as any;
        }
        break;
    }
    
    throw new Error(`Route not found: ${method} ${path}`);
  } catch (error) {
    const mockErrorResponse = {
      ok: false,
      status: 400,
      statusText: error instanceof Error ? error.message : 'Unknown error',
      json: async () => ({ message: error instanceof Error ? error.message : 'Unknown error' }),
      text: async () => error instanceof Error ? error.message : 'Unknown error'
    };
    return mockErrorResponse as any;
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  if (OFFLINE_MODE && url.startsWith('/api')) {
    return routeToLocalStorage(method, url, data);
  }
  
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const url = queryKey.join("/") as string;
    
    if (OFFLINE_MODE && url.startsWith('/api')) {
      const response = await routeToLocalStorage('GET', url);
      return await response.json();
    }
    
    const res = await fetch(url, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
