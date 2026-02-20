import { createFileRoute } from "@tanstack/react-router";
import { Authenticated, useQuery } from "convex/react";

import { api } from "@opencalendar/backend/convex/_generated/api";
import ProfileForm from "@/components/settings/profile-form";
import TimezoneSelector from "@/components/settings/timezone-selector";
import LanguageSelector from "@/components/settings/language-selector";
import DateFormatSelector from "@/components/settings/date-format-selector";
import ChangePasswordForm from "@/components/settings/change-password-form";
import DeleteAccountDialog from "@/components/settings/delete-account-dialog";
import TwoFactorSetup from "@/components/settings/two-factor-setup";
import ActiveSessionsList from "@/components/settings/active-sessions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const authUser = useQuery(api.auth.getCurrentUser);
  const user = useQuery(
    api.users.getUserByAuthId,
    authUser?.userId ? { authId: authUser.userId } : "skip",
  );

  return (
    <Authenticated>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your account settings and preferences.</p>
        </div>

        <div className="space-y-6">
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Update your personal information.</CardDescription>
            </CardHeader>
            <CardContent>
              {authUser?.userId ? (
                <ProfileForm userId={authUser.userId} />
              ) : (
                <div className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
                  <div className="h-4 w-4 rounded-full bg-primary/40" /> Loading profile...
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Timezone & Localization</CardTitle>
              <CardDescription>Configure how dates and times appear.</CardDescription>
            </CardHeader>
            <CardContent>
              {authUser?.userId ? (
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium">Timezone</h3>
                      <TimezoneSelector userId={authUser.userId} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium">Language</h3>
                      <LanguageSelector />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Date Format</h3>
                    <DateFormatSelector />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
                  <div className="h-4 w-4 rounded-full bg-primary/40" /> Loading preferences...
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>Manage your password and authentication.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Change Password</h3>
                <ChangePasswordForm />
              </div>
              <div className="border-t border-border/40 pt-6 space-y-3">
                <h3 className="text-sm font-medium">Two-Factor Authentication</h3>
                <TwoFactorSetup />
              </div>
              <div className="border-t border-border/40 pt-6 space-y-3">
                <h3 className="text-sm font-medium">Active Sessions</h3>
                <ActiveSessionsList />
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/20 shadow-sm bg-destructive/5 dark:bg-destructive/10">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Irreversible and destructive actions.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-destructive/20 bg-background/50 p-4">
                <div>
                  <h3 className="font-medium text-destructive">Delete Account</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Once you delete your account, there is no going back. Please be certain.
                  </p>
                </div>
                {user?.email && <DeleteAccountDialog userEmail={user.email} />}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Authenticated>
  );
}
