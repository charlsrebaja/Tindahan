"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SettingsForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [storeName, setStoreName] = useState("Tindahan");
  const [currency, setCurrency] = useState("PHP");

  // Load from local storage on mount (simulating a fetch)
  useEffect(() => {
    const savedName = localStorage.getItem("storeName");
    const savedCurrency = localStorage.getItem("storeCurrency");
    if (savedName) setStoreName(savedName);
    if (savedCurrency) setCurrency(savedCurrency);
  }, []);

  async function actionHandler(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    localStorage.setItem("storeName", storeName);
    localStorage.setItem("storeCurrency", currency);
    
    setIsLoading(false);
    toast.success("Settings updated successfully");
  }

  return (
    <Card className="border-0 shadow-sm ring-1 ring-border">
      <CardHeader>
        <CardTitle>General Settings</CardTitle>
        <CardDescription>Configure your store preferences.</CardDescription>
      </CardHeader>
      <form onSubmit={actionHandler}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="storeName">Store Name</Label>
            <Input 
              id="storeName" 
              value={storeName} 
              onChange={(e) => setStoreName(e.target.value)} 
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">Default Currency</Label>
            <Select value={currency} onValueChange={(val) => setCurrency(val as string)}>
              <SelectTrigger>
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PHP">PHP (₱)</SelectItem>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save Settings
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
