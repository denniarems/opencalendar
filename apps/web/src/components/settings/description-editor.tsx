"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

function Textarea(props: TextareaProps) {
  return (
    <textarea
      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      {...props}
    />
  );
}

interface DescriptionEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

export default function DescriptionEditor({
  value = "",
  onChange,
  placeholder = "Enter a description for your booking page...",
}: DescriptionEditorProps) {
  const [content, setContent] = useState(value);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    onChange?.(content);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setContent(value);
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  if (isEditing) {
    return (
      <div className="space-y-2">
        <Textarea value={content} onChange={handleChange} placeholder={placeholder} rows={4} />
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSave}>
            Save
          </Button>
          <Button size="sm" variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="min-h-[80px] rounded-md border p-3 text-sm">
        {content || <span className="text-muted-foreground">No description added yet...</span>}
      </div>
      <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
        {content ? "Edit Description" : "Add Description"}
      </Button>
    </div>
  );
}
