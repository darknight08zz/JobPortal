"use client";

import { useState } from "react";
import { Plus, X, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface DynamicListInputProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  error?: string;
}

export function DynamicListInput({
  label,
  value,
  onChange,
  placeholder,
  error,
}: DynamicListInputProps) {
  const [inputValue, setInputValue] = useState("");

  const handleAdd = () => {
    if (inputValue.trim()) {
      if (!value.includes(inputValue.trim())) {
        onChange([...value, inputValue.trim()]);
      }
      setInputValue("");
    }
  };

  const handleRemove = (index: number) => {
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(newValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2 font-bold text-foreground">
          <List className="h-4 w-4 text-primary" />
          {label}
        </Label>
        <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">
          {value.length} Items Added
        </span>
      </div>

      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Type and press Enter..."}
          className="h-11 rounded-xl shadow-sm border-gray-200"
        />
        <Button 
          type="button" 
          onClick={handleAdd} 
          className="h-11 w-11 p-0 rounded-xl"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      {error && <p className="text-xs font-semibold text-destructive">{error}</p>}

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {value.map((item, index) => (
          <div 
            key={index} 
            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-muted/30 hover:bg-muted/50 rounded-xl border border-transparent hover:border-border transition-all animate-in fade-in slide-in-from-left-2 duration-300"
          >
            <div className="flex items-center gap-3">
              <div className="h-1.5 w-1.5 rounded-full bg-primary/40 shrink-0" />
              <span className="text-sm font-medium text-foreground leading-tight">{item}</span>
            </div>
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}

        {value.length === 0 && (
          <div className="py-8 text-center border-2 border-dashed border-muted rounded-xl bg-muted/5">
            <p className="text-xs font-medium text-muted-foreground italic">No items added yet. At least one is required.</p>
          </div>
        )}
      </div>
    </div>
  );
}
