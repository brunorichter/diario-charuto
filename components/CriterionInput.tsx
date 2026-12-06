'use client';

import React from 'react';
import { CriterionScore } from '@/types/cigar';

interface CriterionInputProps {
  label: string;
  max: number;
  value: CriterionScore;
  onChange: (updated: CriterionScore) => void;
  placeholder?: string;
}

export default function CriterionInput({
  label,
  max,
  value,
  onChange,
  placeholder = 'Observações e percepções...',
}: CriterionInputProps) {
  return (
    <div className="bg-[#1C1B19] border border-stone-800/90 rounded-2xl p-4 space-y-3 transition-colors focus-within:border-amber-700/60">
      <div className="flex items-center justify-between gap-2">
        <label className="text-base font-medium text-stone-100">{label}</label>
        <span className="text-lg font-bold tabular-nums text-amber-400">
          {value.score}
          <span className="text-sm font-normal text-stone-400">/{max}</span>
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={max}
        step={0.5}
        value={value.score}
        onChange={(e) =>
          onChange({ ...value, score: parseFloat(e.target.value) })
        }
        className="w-full h-2 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
      />

      <textarea
        rows={2}
        value={value.notes}
        onChange={(e) => onChange({ ...value, notes: e.target.value })}
        placeholder={placeholder}
        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 placeholder:text-stone-500 focus:outline-none focus:border-amber-600 resize-none"
      />
    </div>
  );
}
