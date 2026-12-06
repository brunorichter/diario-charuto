'use client';

import React, { useState } from 'react';
import { CigarReview, calculateTotalScore } from '@/types/cigar';
import {
  X,
  Download,
  Upload,
  Copy,
  Check,
  CheckSquare,
  Square,
  FileJson,
} from 'lucide-react';

interface ShareModalProps {
  reviews: CigarReview[];
  initialSelectedIds?: string[];
  onClose: () => void;
  onImportReviews: (imported: CigarReview[]) => void;
}

export default function ShareModal({
  reviews,
  initialSelectedIds,
  onClose,
  onImportReviews,
}: ShareModalProps) {
  const [tab, setTab] = useState<'export' | 'import'>('export');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialSelectedIds && initialSelectedIds.length > 0
      ? initialSelectedIds
      : reviews.map((r) => r.id)
  );
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === reviews.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(reviews.map((r) => r.id));
    }
  };

  const selectedReviews = reviews.filter((r) => selectedIds.includes(r.id));

  const buildPayload = () =>
    JSON.stringify(
      {
        app: 'DiarioDegustacaoCharutos',
        version: 1,
        exportedAt: new Date().toISOString(),
        items: selectedReviews,
      },
      null,
      2
    );

  const handleDownloadJson = () => {
    if (selectedReviews.length === 0) return;
    const blob = new Blob([buildPayload()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dateStr = new Date().toISOString().slice(0, 10);
    a.download = `charutos-${selectedReviews.length}-avaliacoes-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = async () => {
    if (selectedReviews.length === 0) return;
    await navigator.clipboard.writeText(buildPayload());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const processImportRaw = (rawText: string) => {
    try {
      const parsed = JSON.parse(rawText.trim());
      const items: CigarReview[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.items)
        ? parsed.items
        : parsed.id && parsed.name
        ? [parsed]
        : [];

      if (items.length === 0) {
        setImportStatus({
          type: 'error',
          message: 'Nenhuma avaliação válida encontrada neste arquivo ou código.',
        });
        return;
      }

      onImportReviews(items);
      setImportStatus({
        type: 'success',
        message: `${items.length} avaliação(ões) importada(s) com sucesso!`,
      });
      setImportText('');
    } catch {
      setImportStatus({
        type: 'error',
        message: 'Formato inválido. Verifique se o JSON foi colado por completo.',
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        processImportRaw(event.target.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#181715] border border-stone-800 rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800">
          <h2 className="text-lg font-bold text-stone-100">
            Trocar Avaliações com Amigos
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 border-b border-stone-800 bg-[#141312]">
          <button
            onClick={() => setTab('export')}
            className={`py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition ${
              tab === 'export'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Download className="w-4 h-4" /> Exportar Selecionados
          </button>
          <button
            onClick={() => setTab('import')}
            className={`py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition ${
              tab === 'import'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Upload className="w-4 h-4" /> Importar de Amigo
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {tab === 'export' ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-stone-300">
                  Selecione quais charutos deseja enviar ({selectedIds.length} de{' '}
                  {reviews.length}):
                </span>
                {reviews.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleAll}
                    className="text-xs font-medium text-amber-400 hover:underline"
                  >
                    {selectedIds.length === reviews.length
                      ? 'Desmarcar todos'
                      : 'Selecionar todos'}
                  </button>
                )}
              </div>

              {reviews.length === 0 ? (
                <p className="text-sm text-stone-500 text-center py-8">
                  Você ainda não possui avaliações salvas para exportar.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {reviews.map((item) => {
                    const checked = selectedIds.includes(item.id);
                    const total = calculateTotalScore(item);
                    return (
                      <div
                        key={item.id}
                        onClick={() => toggleId(item.id)}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                          checked
                            ? 'bg-amber-950/20 border-amber-600/60'
                            : 'bg-[#1F1E1C] border-stone-800 hover:border-stone-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {checked ? (
                            <CheckSquare className="w-5 h-5 text-amber-500 shrink-0" />
                          ) : (
                            <Square className="w-5 h-5 text-stone-500 shrink-0" />
                          )}
                          <div className="truncate">
                            <p className="text-sm font-semibold text-stone-100 truncate">
                              {item.name || 'Charuto sem nome'}
                            </p>
                            <p className="text-xs text-stone-400 truncate">
                              {[item.origin, item.vitola, item.date]
                                .filter(Boolean)
                                .join(' • ')}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-amber-400 ml-3 shrink-0">
                          {total}/100
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={selectedReviews.length === 0}
                  onClick={handleDownloadJson}
                  className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-stone-950 font-bold py-3 px-4 rounded-xl transition"
                >
                  <FileJson className="w-4 h-4" /> Baixar Arquivo (.json)
                </button>
                <button
                  type="button"
                  disabled={selectedReviews.length === 0}
                  onClick={handleCopyCode}
                  className="flex items-center justify-center gap-2 bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-stone-100 font-semibold py-3 px-4 rounded-xl transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copiar p/ WhatsApp
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-300 mb-2">
                  1. Carregar arquivo (.json) recebido:
                </label>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="block w-full text-sm text-stone-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-amber-600 file:text-stone-950 hover:file:bg-amber-500 cursor-pointer"
                />
              </div>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-stone-800" />
                <span className="flex-shrink mx-3 text-xs text-stone-500 uppercase">
                  ou cole o texto
                </span>
                <div className="flex-grow border-t border-stone-800" />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-300 mb-2">
                  2. Colar código copiado do WhatsApp:
                </label>
                <textarea
                  rows={5}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='Cole aqui o texto JSON começando com { "app": "DiarioDegustacaoCharutos" ... }'
                  className="w-full bg-[#121110] border border-stone-800 rounded-xl p-3 text-xs font-mono text-stone-200 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  disabled={!importText.trim()}
                  onClick={() => processImportRaw(importText)}
                  className="mt-2 w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-stone-950 font-bold py-2.5 px-4 rounded-xl transition"
                >
                  Importar Código Colado
                </button>
              </div>

              {importStatus && (
                <div
                  className={`p-3 rounded-xl text-sm ${
                    importStatus.type === 'success'
                      ? 'bg-emerald-950/60 border border-emerald-700 text-emerald-200'
                      : 'bg-red-950/60 border border-red-700 text-red-200'
                  }`}
                >
                  {importStatus.message}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
