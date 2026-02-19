"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DATE_FORMATS = [
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (e.g., 01/31/2024)" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (e.g., 31/01/2024)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (e.g., 2024-01-31)" },
];

export default function DateFormatSelector({
  value = "MM/DD/YYYY",
  onChange,
}: {
  value?: string;
  onChange?: (value: string | null) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[280px]">
        <SelectValue placeholder="Select date format" />
      </SelectTrigger>
      <SelectContent>
        {DATE_FORMATS.map((format) => (
          <SelectItem key={format.value} value={format.value}>
            {format.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
