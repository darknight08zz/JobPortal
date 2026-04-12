"use client";

import { useState, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface SalaryRangeSliderProps {
  defaultValue?: [number, number];
  onChange: (values: [number, number]) => void;
  className?: string;
}

const MIN = 0;
const MAX = 3000000;
const STEP = 50000;

export function SalaryRangeSlider({ 
  defaultValue = [MIN, MAX], 
  onChange,
  className 
}: SalaryRangeSliderProps) {
  const [values, setValues] = useState<[number, number]>(defaultValue);

  useEffect(() => {
    setValues(defaultValue);
  }, [defaultValue]);

  // Handle "commit" behavior manually via debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      // Only trigger if values have actually changed from the default to avoid initial loop
      if (values[0] !== defaultValue[0] || values[1] !== defaultValue[1]) {
        onChange(values);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [values, onChange, defaultValue]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const isAnySalary = values[0] === MIN && values[1] === MAX;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex justify-between items-end">
        <span className="text-sm font-black text-gray-900 uppercase tracking-widest">
          Salary Range
        </span>
        <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 px-3 py-1 rounded-lg">
          {isAnySalary 
            ? "Any Salary" 
            : `${formatCurrency(values[0])} – ${formatCurrency(values[1])}`
          }
        </span>
      </div>

      <Slider
        defaultValue={defaultValue}
        value={values}
        min={MIN}
        max={MAX}
        step={STEP}
        onValueChange={(v: number | readonly number[]) => {
          setValues(v as [number, number]);
        }}
        className="py-4"
      />

      <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
        <span>{formatCurrency(MIN)}</span>
        <span>{formatCurrency(MAX)}+</span>
      </div>
    </div>
  );
}
