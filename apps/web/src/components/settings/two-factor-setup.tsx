"use client";

import { useState } from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface TwoFactorSetupProps {
  enabled?: boolean;
}

export default function TwoFactorSetup({ enabled = false }: TwoFactorSetupProps) {
  const [isEnabled, setIsEnabled] = useState(enabled);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsEnabled(!isEnabled);
      toast.success(isEnabled ? "2FA disabled" : "2FA enabled");
    } catch {
      toast.error("Failed to update 2FA settings");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Two-Factor Authentication</CardTitle>
        <CardDescription>
          Add an extra layer of security to your account by requiring a verification code in
          addition to your password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">{isEnabled ? "2FA is enabled" : "2FA is disabled"}</div>
            <div className="text-sm text-muted-foreground">
              {isEnabled
                ? "Your account is protected with two-factor authentication"
                : "Protect your account with 2FA"}
            </div>
          </div>
          <Button
            onClick={handleToggle}
            disabled={isLoading}
            variant={isEnabled ? "outline" : "default"}
          >
            {isLoading ? "Loading..." : isEnabled ? "Disable" : "Enable"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
