"use client";

import { useState } from "react";

import { api } from "@opencalendar/backend/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfileForm({ userId }: { userId: string }) {
  const user = useQuery(api.users.getUserByAuthId, { authId: userId });
  const updateUser = useMutation(api.users.updateUser);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    defaultValues: {
      name: user?.name ?? "",
      username: user?.username ?? "",
      avatarUrl: user?.avatarUrl ?? "",
    },
    onSubmit: async ({ value }) => {
      if (!user) return;
      setIsSubmitting(true);
      try {
        await updateUser({
          userId: user._id,
          name: value.name,
          username: value.username || undefined,
          avatarUrl: value.avatarUrl || undefined,
        });
        toast.success("Profile updated successfully");
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to update profile";
        toast.error(message);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const checkUsernameAvailability = async (username: string) => {
    if (!username || username.length < 3) {
      setUsernameAvailable(null);
      return;
    }
    setUsernameChecking(true);
    try {
      const result = await fetch(`/api/check-username?username=${encodeURIComponent(username)}`);
      const data = await result.json();
      setUsernameAvailable(data.available);
    } catch {
      setUsernameAvailable(null);
    } finally {
      setUsernameChecking(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
        form.setFieldValue("avatarUrl", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!user) {
    return (
      <div className="space-y-4">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded bg-muted" />
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 overflow-hidden rounded-full bg-muted">
          {avatarPreview || user.avatarUrl ? (
            <img
              src={avatarPreview || user.avatarUrl}
              alt="Avatar"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-muted-foreground">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <Label htmlFor="avatar">Profile Photo</Label>
          <Input
            id="avatar"
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="mt-1 w-auto"
          />
          <p className="mt-1 text-xs text-muted-foreground">JPG, PNG or GIF. Max 2MB.</p>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={user.email} disabled className="bg-muted" />
        <p className="text-xs text-muted-foreground">
          Email cannot be changed. Contact support if needed.
        </p>
      </div>

      <form.Field name="name">
        {(field) => (
          <div className="grid gap-2">
            <Label htmlFor={field.name}>Full Name</Label>
            <Input
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Your full name"
            />
          </div>
        )}
      </form.Field>

      <form.Field name="username">
        {(field) => (
          <div className="grid gap-2">
            <Label htmlFor={field.name}>Username</Label>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">opencalendar.com/</span>
              <Input
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={(e) => {
                  field.handleBlur();
                  checkUsernameAvailability(e.target.value);
                }}
                onChange={(e) => {
                  const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                  field.handleChange(value);
                  setUsernameAvailable(null);
                }}
                placeholder="your-username"
              />
            </div>
            {usernameChecking && (
              <p className="text-sm text-muted-foreground">Checking availability...</p>
            )}
            {usernameAvailable === true && (
              <p className="text-sm text-green-500">Username is available!</p>
            )}
            {usernameAvailable === false && (
              <p className="text-sm text-red-500">Username is already taken</p>
            )}
            <p className="text-xs text-muted-foreground">
              This will be your public booking page URL
            </p>
          </div>
        )}
      </form.Field>

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
