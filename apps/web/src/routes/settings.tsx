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
      <div className="container mx-auto max-w-2xl py-8">
        <h1 className="mb-6 text-3xl font-bold">Settings</h1>
        <div className="space-y-6">
          <section className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Profile</h2>
            {authUser?.userId ? (
              <ProfileForm userId={authUser.userId} />
            ) : (
              <p className="text-muted-foreground">Loading...</p>
            )}
          </section>

          <section className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Timezone & Localization</h2>
            {authUser?.userId ? (
              <div className="space-y-6">
                <div>
                  <h3 className="mb-2 text-sm font-medium">Timezone</h3>
                  <TimezoneSelector userId={authUser.userId} />
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-medium">Language</h3>
                  <LanguageSelector />
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-medium">Date Format</h3>
                  <DateFormatSelector />
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">Loading...</p>
            )}
          </section>

          <section className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Security</h2>
            <div className="space-y-6">
              <div>
                <h3 className="mb-3 text-sm font-medium">Change Password</h3>
                <ChangePasswordForm />
              </div>
              <div className="border-t pt-6">
                <h3 className="mb-3 text-sm font-medium">Two-Factor Authentication</h3>
                <TwoFactorSetup />
              </div>
              <div className="border-t pt-6">
                <h3 className="mb-3 text-sm font-medium">Active Sessions</h3>
                <ActiveSessionsList />
              </div>
            </div>
          </section>

          <section className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Danger Zone</h2>
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950">
              <h3 className="mb-2 font-medium text-red-700 dark:text-red-300">Delete Account</h3>
              <p className="mb-4 text-sm text-red-600 dark:text-red-400">
                Once you delete your account, there is no going back. Please be certain.
              </p>
              {user?.email && <DeleteAccountDialog userEmail={user.email} />}
            </div>
          </section>
        </div>
      </div>
    </Authenticated>
  );
}
