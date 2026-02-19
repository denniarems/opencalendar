import { createFileRoute } from "@tanstack/react-router";
import { Authenticated, useQuery, useMutation } from "convex/react";
import { useState } from "react";

import { api } from "@opencalendar/backend/convex/_generated/api";
import ColorPicker from "@/components/settings/color-picker";
import DescriptionEditor from "@/components/settings/description-editor";
import BookingPagePreview from "@/components/settings/booking-page-preview";
import CustomFieldsSettings from "@/components/settings/custom-fields-settings";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/settings/branding")({
  component: BrandingPage,
});

function BrandingPage() {
  const authUser = useQuery(api.auth.getCurrentUser);
  const user = useQuery(
    api.users.getUserByAuthId,
    authUser?.userId ? { authId: authUser.userId } : "skip",
  );
  const userSettings = useQuery(
    api.availability.getUserSettings,
    user?._id ? { userId: user._id } : "skip",
  );
  const updateSettings = useMutation(api.availability.createOrUpdateUserSettings);

  const [themeColor, setThemeColor] = useState(userSettings?.themeColor ?? "#2563eb");
  const [bookingDescription, setBookingDescription] = useState(
    userSettings?.bookingDescription ?? "",
  );
  const [customFields, setCustomFields] = useState(userSettings?.customFields ?? []);

  const handleSave = async () => {
    if (!user?._id) return;
    try {
      await updateSettings({
        userId: user._id,
        defaultBookingDuration: userSettings?.defaultBookingDuration ?? 30,
        bufferTime: userSettings?.bufferTime ?? 0,
        minimumNotice: userSettings?.minimumNotice ?? 60,
        themeColor,
        bookingDescription,
        customFields,
      });
      toast.success("Branding settings saved");
    } catch (error) {
      toast.error("Failed to save settings");
    }
  };

  return (
    <Authenticated>
      <div className="container mx-auto max-w-4xl py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Booking Page Customization</h1>
          <Button onClick={handleSave}>Save Changes</Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <section className="rounded-lg border p-6">
              <h2 className="mb-4 text-xl font-semibold">Branding</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="mb-2 text-sm font-medium">Theme Color</h3>
                  <ColorPicker value={themeColor} onChange={setThemeColor} />
                </div>
              </div>
            </section>

            <section className="rounded-lg border p-6">
              <h2 className="mb-4 text-xl font-semibold">Booking Description</h2>
              <DescriptionEditor value={bookingDescription} onChange={setBookingDescription} />
            </section>

            <section className="rounded-lg border p-6">
              <h2 className="mb-4 text-xl font-semibold">Custom Form Fields</h2>
              <CustomFieldsSettings value={customFields} onChange={setCustomFields} />
            </section>
          </div>

          <div>
            <BookingPagePreview
              themeColor={themeColor}
              bookingDescription={bookingDescription}
              userName={user?.name}
            />
          </div>
        </div>
      </div>
    </Authenticated>
  );
}
