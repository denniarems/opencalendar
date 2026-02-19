"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PRESET_COLORS = [
  "#2563eb", // Blue
  "#7c3aed", // Violet
  "#db2777", // Pink
  "#dc2626", // Red
  "#ea580c", // Orange
  "#16a34a", // Green
  "#0891b2", // Cyan
  "#4f46e5", // Indigo
];

interface ColorPickerProps {
  value?: string;
  onChange?: (value: string) => void;
}

export default function ColorPicker({ value = "#2563eb", onChange }: ColorPickerProps) {
  const [customColor, setCustomColor] = useState(value);

  const handleCustomColorChange = (color: string) => {
    setCustomColor(color);
    onChange?.(color);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onChange?.(color)}
            className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
              value === color ? "border-foreground" : "border-transparent"
            }`}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="custom-color">Custom Color:</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={customColor}
            onChange={(e) => handleCustomColorChange(e.target.value)}
            className="h-8 w-14 cursor-pointer rounded border bg-transparent"
          />
          <Input
            id="custom-color"
            type="text"
            value={customColor}
            onChange={(e) => handleCustomColorChange(e.target.value)}
            className="w-28 font-mono uppercase"
            placeholder="#000000"
          />
        </div>
      </div>
    </div>
  );
}
