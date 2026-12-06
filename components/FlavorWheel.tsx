'use client';

import React, { useState, useRef } from 'react';
import {
  FLAVOR_WHEEL_DATA,
  StageFlavors,
  TASTING_STAGES,
  TastingStage,
} from '@/types/cigar';
import { RotateCcw, RotateCw } from 'lucide-react';

interface FlavorWheelProps {
  flavorsByStage: StageFlavors;
  onToggleFlavor?: (stage: TastingStage, flavor: string) => void;
  readOnly?: boolean;
}

export default function FlavorWheel({
  flavorsByStage,
  onToggleFlavor,
  readOnly = false,
}: FlavorWheelProps) {
  const [activeStage, setActiveStage] = useState<TastingStage>('initial');
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragState = useRef<{
    active: boolean;
    startAngle: number;
    startRotation: number;
    startX: number;
    startY: number;
    moved: boolean;
  }>({
    active: false,
    startAngle: 0,
    startRotation: 0,
    startX: 0,
    startY: 0,
    moved: false,
  });

  const selectedFlavors = flavorsByStage[activeStage] || [];
  const activeStageMeta = TASTING_STAGES.find((s) => s.key === activeStage)!;

  const size = 340;
  const center = size / 2;
  const outerRadius = 162;
  const innerRadius = 56;
  const sliceAngle = 360 / FLAVOR_WHEEL_DATA.length;

  const polarToCartesian = (
    cx: number,
    cy: number,
    r: number,
    angleInDegrees: number
  ) => {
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

  const getPointerAngle = (clientX: number, clientY: number) => {
    if (!svgRef.current) return 0;
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (readOnly) return;
    const angle = getPointerAngle(e.clientX, e.clientY);
    dragState.current = {
      active: true,
      startAngle: angle,
      startRotation: rotation,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState.current.active) return;
    const dist = Math.hypot(
      e.clientX - dragState.current.startX,
      e.clientY - dragState.current.startY
    );
    if (dist > 5) {
      dragState.current.moved = true;
    }
    const currentAngle = getPointerAngle(e.clientX, e.clientY);
    let delta = currentAngle - dragState.current.startAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    setRotation(dragState.current.startRotation + delta);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheelItemClick = (flavor: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (readOnly || dragState.current.moved) return;
    onToggleFlavor?.(activeStage, flavor);
  };

  // Descobre qual fatia está alinhada ao marcador superior (12h = 0°)
  const normalizedRot = (((-rotation) % 360) + 360) % 360;
  const topSliceIndex =
    Math.round(normalizedRot / sliceAngle) % FLAVOR_WHEEL_DATA.length;
  const topSlice = FLAVOR_WHEEL_DATA[topSliceIndex];

  const rotateBy = (deg: number) => {
    setRotation((prev) => prev + deg);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Seletor de etapas da degustação */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-[#141312] p-1.5 rounded-xl border border-stone-800">
        {TASTING_STAGES.map((stage) => {
          const count = (flavorsByStage[stage.key] || []).length;
          const isActive = activeStage === stage.key;
          return (
            <button
              key={stage.key}
              type="button"
              onClick={() => setActiveStage(stage.key)}
              className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-semibold transition ${
                isActive
                  ? 'bg-amber-600 text-stone-950 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/70'
              }`}
            >
              <span className="truncate">{stage.shortLabel}</span>
              {count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive
                      ? 'bg-stone-950/20 text-stone-950'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Marcador superior para apontar o sabor ao girar */}
      <div className="flex flex-col items-center -mb-2.5 z-10 pointer-events-none">
        <span className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold mb-0.5">
          {activeStageMeta.label} • {topSlice.category}
        </span>
        <div className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[10px] border-t-amber-400 drop-shadow" />
      </div>

      {/* Roda SVG giratória */}
      <div className="relative w-full max-w-[340px] aspect-square select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${size} ${size}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`w-full h-full drop-shadow-xl touch-none ${
            readOnly ? '' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <g
            transform={`rotate(${rotation} ${center} ${center})`}
            style={{
              transition: isDragging
                ? 'none'
                : 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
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
                  onClick={(e) => handleWheelItemClick(slice.category, e)}
                  className={
                    readOnly ? '' : 'cursor-pointer transition-opacity hover:opacity-95'
                  }
                >
                  <path
                    d={createSlicePath(startAngle, endAngle)}
                    fill={slice.color}
                    stroke="#181715"
                    strokeWidth={isCategorySelected ? '3.5' : '2.5'}
                    opacity={
                      selectedFlavors.length === 0 || isCategorySelected
                        ? 1
                        : 0.45
                    }
                  />
                  <text
                    x={titlePos.x}
                    y={titlePos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#FFFFFF"
                    fontSize="10.5"
                    fontWeight="700"
                    transform={`rotate(${-rotation} ${titlePos.x} ${titlePos.y})`}
                  >
                    {slice.category}
                  </text>
                  {[note1Pos, note2Pos, note3Pos].map((pos, nIdx) => {
                    const noteName = slice.notes[nIdx];
                    const isNoteActive = selectedFlavors.includes(noteName);
                    return (
                      <text
                        key={noteName}
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={isNoteActive ? '#FDE68A' : '#F5F5F4'}
                        fontSize="8.8"
                        fontWeight={isNoteActive ? '700' : '400'}
                        textDecoration={isNoteActive ? 'underline' : 'none'}
                        transform={`rotate(${-rotation} ${pos.x} ${pos.y})`}
                        onClick={(e) => handleWheelItemClick(noteName, e)}
                      >
                        {noteName}
                      </text>
                    );
                  })}
                </g>
              );
            })}
          </g>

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
            y={center - 10}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#FBBF24"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="0.5"
          >
            {activeStageMeta.shortLabel.toUpperCase()}
          </text>
          <text
            x={center}
            y={center + 3}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="700"
            letterSpacing="0.4"
          >
            RODA DE
          </text>
          <text
            x={center}
            y={center + 16}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="700"
            letterSpacing="0.4"
          >
            SABORES
          </text>
        </svg>
      </div>

      {/* Controles de giro + marcação rápida da fatia no topo */}
      {!readOnly && (
        <div className="w-full flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => rotateBy(-sliceAngle)}
            className="flex items-center gap-1 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium px-3 py-2 rounded-xl border border-stone-700 transition"
            title="Girar para a esquerda"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Girar
          </button>

          <button
            type="button"
            onClick={() => onToggleFlavor?.(activeStage, topSlice.category)}
            className={`flex-1 text-xs font-bold px-3 py-2 rounded-xl border transition truncate ${
              selectedFlavors.includes(topSlice.category)
                ? 'bg-amber-600 border-amber-500 text-stone-950'
                : 'bg-[#141312] border-stone-700 text-amber-300 hover:border-amber-500'
            }`}
          >
            {selectedFlavors.includes(topSlice.category)
              ? `✓ ${topSlice.category} marcado`
              : `Marcar ${topSlice.category}`}
          </button>

          <button
            type="button"
            onClick={() => rotateBy(sliceAngle)}
            className="flex items-center gap-1 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium px-3 py-2 rounded-xl border border-stone-700 transition"
            title="Girar para a direita"
          >
            Girar <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Botões de seleção rápida da etapa ativa */}
      {!readOnly && (
        <div className="w-full space-y-2.5">
          <p className="text-xs text-stone-400 text-center">
            Arraste a roda para girar ou toque nas notas de{' '}
            <strong className="text-stone-200">{activeStageMeta.label}</strong>:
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
                  onClick={() => onToggleFlavor?.(activeStage, group.category)}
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
                      onClick={() => onToggleFlavor?.(activeStage, note)}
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

          {/* Resumo compacto das notas marcadas nas 4 etapas */}
          {TASTING_STAGES.some(
            (s) => (flavorsByStage[s.key] || []).length > 0
          ) && (
            <div className="bg-[#141312] border border-stone-800 rounded-xl p-3 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Resumo por etapa
              </p>
              {TASTING_STAGES.map((stage) => {
                const items = flavorsByStage[stage.key] || [];
                if (items.length === 0) return null;
                return (
                  <div key={stage.key} className="text-xs text-stone-300">
                    <span className="font-semibold text-amber-400">
                      {stage.shortLabel}:
                    </span>{' '}
                    {items.join(', ')}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
