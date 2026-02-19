"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

interface CustomField {
  id: string;
  name: string;
  type: "text" | "textarea" | "dropdown" | "checkbox";
  required: boolean;
  options?: string[];
}

interface CustomFieldsSettingsProps {
  value?: CustomField[];
  onChange?: (fields: CustomField[]) => void;
}

export default function CustomFieldsSettings({ value = [], onChange }: CustomFieldsSettingsProps) {
  const [fields, setFields] = useState<CustomField[]>(value);
  const [editingId, setEditingId] = useState<string | null>(null);

  const addField = () => {
    const newField: CustomField = {
      id: crypto.randomUUID(),
      name: "",
      type: "text",
      required: false,
    };
    const updated = [...fields, newField];
    setFields(updated);
    setEditingId(newField.id);
    onChange?.(updated);
  };

  const updateField = (id: string, updates: Partial<CustomField>) => {
    const updated = fields.map((f) => (f.id === id ? { ...f, ...updates } : f));
    setFields(updated);
    onChange?.(updated);
  };

  const deleteField = (id: string) => {
    const updated = fields.filter((f) => f.id !== id);
    setFields(updated);
    onChange?.(updated);
  };

  const fieldTypes = [
    { value: "text", label: "Text Input" },
    { value: "textarea", label: "Text Area" },
    { value: "dropdown", label: "Dropdown" },
    { value: "checkbox", label: "Checkbox" },
  ];

  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <div key={field.id} className="rounded-lg border p-4">
          {editingId === field.id ? (
            <div className="space-y-3">
              <div className="grid gap-2">
                <Label>Field Name</Label>
                <Input
                  value={field.name}
                  onChange={(e) => updateField(field.id, { name: e.target.value })}
                  placeholder="e.g., Company Name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Field Type</Label>
                  <Select
                    value={field.type}
                    onValueChange={(value) =>
                      updateField(field.id, { type: value as CustomField["type"] })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fieldTypes.map((ft) => (
                        <SelectItem key={ft.value} value={ft.value}>
                          {ft.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between rounded-md border p-3">
                  <Label className="text-sm">Required</Label>
                  <Switch
                    checked={field.required}
                    onCheckedChange={(checked) => updateField(field.id, { required: checked })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setEditingId(null)}>
                  Done
                </Button>
                <Button size="sm" variant="destructive" onClick={() => deleteField(field.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{field.name || "Unnamed field"}</div>
                <div className="text-sm text-muted-foreground">
                  {fieldTypes.find((ft) => ft.value === field.type)?.label}
                  {field.required && " • Required"}
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => setEditingId(field.id)}>
                Edit
              </Button>
            </div>
          )}
        </div>
      ))}
      <Button variant="outline" onClick={addField}>
        Add Custom Field
      </Button>
    </div>
  );
}
