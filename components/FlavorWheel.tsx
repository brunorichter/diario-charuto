'use client';

import React from 'react';
import { FLAVOR_WHEEL_DATA } from '@/types/cigar';

interface FlavorWheelProps {
  selectedFlavors: string[];
  onToggleFlavor?: (flavor: string) => void;
  readOnly?: boolean;
}

export default function FlavorWheel({
  selectedFlavors,
  onToggleFlavor,
  readOnly = false,
}: FlavorWheelProps) {
  const size = 340;
  const center = size / 2;
  const outerRadius = 162;
  const innerRadius = 56;
  const sliceAngle = 360 / FLAVOR_WHEEL_DATA.length;

  const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians),
    };
  };

  const createSlicePath = (startAngle: number, endAngle: number) => {
    const startOuter = polarToCartesian(center, center, outerRadius, endAngle);
    const endOuter = polarToCartesian(center, center, outerRadius, startAngle);
    const startInner = polarToCartesian(center, center, innerRadius, endAngle);
    const endInner = polarToCartesian(center, center, innerRadius, startAngle);

    return [
      'M', startOuter.x, startOuter.y,
      'A', outerRadius, outerRadius, 0, 0, 0, endOuter.x, endOuter.y,
      'L', endInner.x, endInner.y,
      'A', innerRadius, innerRadius, 0, 0, 1, startInner.x, startInner.y,
      'Z',
    ].join(' ');
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-full max-w-[340px] aspect-square select-none">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full drop-shadow-xl">
          {FLAVOR_WHEEL_DATA.map((slice, index) => {
            const startAngle = index * sliceAngle - sliceAngle / 2;
            const endAngle = startAngle + sliceAngle;
            const midAngle = index * sliceAngle;

            const isCategorySelected =
              selectedFlavors.includes(slice.category) ||
              slice.notes.some((n) => selectedFlavors.includes(n));

            const titlePos = polarToCartesian(center, center, 134, midAngle);
            const note1Pos = polarToCartesian(center, center, 112, midAngle);
            const note2Pos = polarToCartesian(center, center, 95, midAngle);
            const note3Pos = polarToCartesian(center, center, 78, midAngle);

            return (
              <g
                key={slice.category}
                onClick={() => !readOnly && onToggleFlavor?.(slice.category)}
                className={readOnly ? '' : 'cursor-pointer transition-opacity hover:opacity-90'}
              >
                <path
                  d={createSlicePath(startAngle, endAngle)}
                  fill={slice.color}
                  stroke="#181715"
                  strokeWidth={isCategorySelected ? '3.5' : '2.5'}
                  opacity={selectedFlavors.length === 0 || isCategorySelected ? 1 : 0.45}
                />
                <text
                  x={titlePos.x}
                  y={titlePos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#FFFFFF"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {slice.category}
                </text>
                {[note1Pos, note2Pos, note3Pos].map((pos, nIdx) => (
                  <text
                    key={slice.notes[nIdx]}
                    x={pos.x}
                    y={pos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#F5F5F4"
                    fontSize="8.8"
                    fontWeight={selectedFlavors.includes(slice.notes[nIdx]) ? '700' : '400'}
                  >
                    {slice.notes[nIdx]}
                  </text>
                ))}
              </g>
            );
          })}

          <circle
            cx={center}
            cy={center}
            r={innerRadius - 2}
            fill="#241F1C"
            stroke="#181715"
            strokeWidth="3"
          />
          <text
            x={center}
            y={center - 7}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="700"
            letterSpacing="0.5"
          >
            RODA DE
          </text>
          <text
            x={center}
            y={center + 9}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="700"
            letterSpacing="0.5"
          >
            SABORES
          </text>
        </svg>
      </div>

      {!readOnly && (
        <div className="w-full space-y-2.5">
          <p className="text-xs text-stone-400 text-center">
            Toque na roda ou selecione as notas específicas percebidas:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FLAVOR_WHEEL_DATA.map((group) => (
              <div
                key={group.category}
                className="flex flex-wrap items-center gap-1.5 bg-stone-900/80 border border-stone-800 rounded-xl p-2"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: group.color }}
                />
                <button
                  type="button"
                  onClick={() => onToggleFlavor?.(group.category)}
                  className={`text-xs font-semibold px-2 py-0.5 rounded-md transition ${
                    selectedFlavors.includes(group.category)
                      ? 'bg-amber-600 text-white'
                      : 'text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  {group.category}
                </button>
                {group.notes.map((note) => {
                  const active = selectedFlavors.includes(note);
                  return (
                    <button
                      key={note}
                      type="button"
                      onClick={() => onToggleFlavor?.(note)}
                      className={`text-xs px-2 py-0.5 rounded-full border transition ${
                        active
                          ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-medium'
                          : 'border-stone-700 text-stone-400 hover:border-stone-500'
                      }`}
                    >
                      {note}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
