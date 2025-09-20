import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Download, Upload } from "lucide-react";
import MobileLayout from "@/components/layout/mobile-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/components/ui/theme-provider";
import { insertCategorySchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { localStorageAdapter } from "@/lib/localStorageAdapter";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { Skeleton } from "@/components/ui/skeleton";

const formSchema = insertCategorySchema.extend({
  color: z.string().min(1, "Color is required"),
});

type FormData = z.infer<typeof formSchema>;

const predefinedColors = [
  "hsl(0, 85%, 60%)",      // Red
  "hsl(210, 100%, 50%)",   // Blue
  "hsl(160, 60%, 45%)",    // Green
  "hsl(280, 65%, 60%)",    // Purple
  "hsl(35, 90%, 55%)",     // Orange
  "hsl(340, 65%, 60%)",    // Pink
  "hsl(45, 90%, 55%)",     // Yellow
  "hsl(190, 70%, 50%)",    // Cyan
];

export default function Settings() {
  const [isCreateCategoryOpen, setIsCreateCategoryOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: categories, isLoading } = useQuery({
    queryKey: ["/api/categories"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      icon: "tag",
      color: predefinedColors[0],
      isDefault: false,
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/categories", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "Success", description: "Category created successfully" });
      form.reset();
      setIsCreateCategoryOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create category", variant: "destructive" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "Success", description: "Category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete category", variant: "destructive" });
    },
  });

  const onSubmit = (data: FormData) => {
    createCategoryMutation.mutate(data);
  };

  const handleExportData = () => {
    try {
      const data = localStorageAdapter.exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `expense-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({ title: "Success", description: "Data exported successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to export data", variant: "destructive" });
    }
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        await localStorageAdapter.importData(content);
        queryClient.invalidateQueries();
        toast({ title: "Success", description: "Data imported successfully" });
      } catch (error) {
        toast({ title: "Error", description: "Failed to import data. Please check the file format.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearAllData = async () => {
    try {
      await localStorageAdapter.clearAllData();
      queryClient.invalidateQueries();
      toast({ title: "Success", description: "All data cleared successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to clear data", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <MobileLayout title="Settings">
        <div className="p-4 space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </MobileLayout>
    );
  }

  const customCategories = (categories || []).filter((cat: any) => !cat.isDefault);
  const defaultCategories = (categories || []).filter((cat: any) => cat.isDefault);

  return (
    <MobileLayout title="Settings">
      <div className="p-4 space-y-6">
        {/* Theme Settings */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3" data-testid="title-theme-settings">Theme</h3>
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant={theme === "light" ? "default" : "outline"}
              onClick={() => setTheme("light")}
              className="text-sm"
              data-testid="button-theme-light"
            >
              Light
            </Button>
            <Button
              variant={theme === "dark" ? "default" : "outline"}
              onClick={() => setTheme("dark")}
              className="text-sm"
              data-testid="button-theme-dark"
            >
              Dark
            </Button>
            <Button
              variant={theme === "system" ? "default" : "outline"}
              onClick={() => setTheme("system")}
              className="text-sm"
              data-testid="button-theme-system"
            >
              System
            </Button>
          </div>
        </Card>

        {/* Custom Categories */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold" data-testid="title-custom-categories">Custom Categories</h3>
            <Dialog open={isCreateCategoryOpen} onOpenChange={setIsCreateCategoryOpen}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="button-add-category">
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Custom Category</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Gym Membership"
                              data-testid="input-category-name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="color"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Color</FormLabel>
                          <div className="grid grid-cols-4 gap-2">
                            {predefinedColors.map((color) => (
                              <button
                                key={color}
                                type="button"
                                onClick={() => field.onChange(color)}
                                className={`w-10 h-10 rounded-lg border-2 ${
                                  field.value === color ? "border-foreground" : "border-border"
                                }`}
                                style={{ backgroundColor: color }}
                                data-testid={`color-${color}`}
                              />
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={createCategoryMutation.isPending}
                      data-testid="button-save-category"
                    >
                      {createCategoryMutation.isPending ? "Creating..." : "Create Category"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {customCategories.length === 0 ? (
            <p className="text-muted-foreground text-center py-4" data-testid="text-no-custom-categories">
              No custom categories created yet
            </p>
          ) : (
            <div className="space-y-2">
              {customCategories.map((category: any) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-2 rounded-lg border"
                  data-testid={`category-${category.id}`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: category.color }}
                    />
                    <span data-testid={`text-category-name-${category.id}`}>{category.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteCategoryMutation.mutate(category.id)}
                    className="text-destructive hover:text-destructive"
                    data-testid={`button-delete-category-${category.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Default Categories */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3" data-testid="title-default-categories">Default Categories</h3>
          <div className="space-y-2">
            {defaultCategories.map((category: any) => (
              <div
                key={category.id}
                className="flex items-center gap-2 p-2"
                data-testid={`default-category-${category.id}`}
              >
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: category.color }}
                />
                <span data-testid={`text-default-category-name-${category.id}`}>{category.name}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Data Management */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3" data-testid="title-data-management">Data Management</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Export Data</p>
                <p className="text-sm text-muted-foreground">Download a backup of all your data</p>
              </div>
              <Button 
                onClick={handleExportData}
                variant="outline" 
                size="sm"
                data-testid="button-export-data"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Import Data</p>
                <p className="text-sm text-muted-foreground">Restore data from a backup file</p>
              </div>
              <Button 
                onClick={() => fileInputRef.current?.click()}
                variant="outline" 
                size="sm"
                data-testid="button-import-data"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Clear All Data</p>
                <p className="text-sm text-muted-foreground">Remove all data and reset to defaults</p>
              </div>
              <Button 
                onClick={handleClearAllData}
                variant="destructive" 
                size="sm"
                data-testid="button-clear-data"
              >
                Clear All
              </Button>
            </div>
          </div>
          
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportData}
            className="hidden"
            data-testid="input-import-file"
          />
        </Card>

        {/* App Information */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3" data-testid="title-app-info">App Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Version</span>
              <span data-testid="text-app-version">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Build</span>
              <span data-testid="text-app-build">2024.12.1</span>
            </div>
          </div>
        </Card>
      </div>
    </MobileLayout>
  );
}
