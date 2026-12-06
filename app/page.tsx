'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  CigarReview,
  StageFlavors,
  TASTING_STAGES,
  TastingStage,
  calculateTotalScore,
  createEmptyStageFlavors,
  getScoreClassification,
} from '@/types/cigar';
import CriterionInput from '@/components/CriterionInput';
import FlavorWheel from '@/components/FlavorWheel';
import ShareModal from '@/components/ShareModal';
import {
  Plus,
  Share2,
  Trash2,
  Search,
  Copy,
  Check,
  ArrowLeft,
  Save,
  ExternalLink,
  CheckSquare,
  Square,
  Flame,
} from 'lucide-react';

const STORAGE_KEY = 'charuto_degustacoes_v1';

const createEmptyReview = (): CigarReview => ({
  id: crypto.randomUUID(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  reviewer: '',
  name: '',
  origin: '',
  vitola: '',
  date: new Date().toISOString().slice(0, 10),
  price: '',
  construction: { score: 0, notes: '' },
  coldDraw: { score: 0, notes: '' },
  firstThird: { score: 0, notes: '' },
  secondThird: { score: 0, notes: '' },
  lastThird: { score: 0, notes: '' },
  smoke: { score: 0, notes: '' },
  drawAndBurn: { score: 0, notes: '' },
  complexity: { score: 0, notes: '' },
  overall: { score: 0, notes: '' },
  environment: '',
  drinkPairing: '',
  storage: '',
  duration: '',
  perceivedStrength: '',
  selectedFlavors: [],
  flavorsByStage: createEmptyStageFlavors(),
});

const getReviewStageFlavors = (review: CigarReview): StageFlavors => {
  if (review.flavorsByStage) {
    return {
      ...createEmptyStageFlavors(),
      ...review.flavorsByStage,
    };
  }
  const base = createEmptyStageFlavors();
  if (review.selectedFlavors?.length > 0) {
    base.initial = [...review.selectedFlavors];
  }
  return base;
};

export default function CigarTastingApp() {
  const [reviews, setReviews] = useState<CigarReview[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [currentReview, setCurrentReview] = useState<CigarReview>(createEmptyReview());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedForShare, setSelectedForShare] = useState<string[]>([]);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setReviews(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Erro ao ler localStorage', e);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    }
  }, [reviews, loaded]);

  const totalScore = useMemo(
    () => calculateTotalScore(currentReview),
    [currentReview]
  );
  const classification = useMemo(
    () => getScoreClassification(totalScore),
    [totalScore]
  );

  const handleNewReview = () => {
    setCurrentReview(createEmptyReview());
    setView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditReview = (review: CigarReview) => {
    setCurrentReview({ ...review });
    setView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: CigarReview = {
      ...currentReview,
      name: currentReview.name.trim() || 'Charuto sem identificação',
      updatedAt: new Date().toISOString(),
    };

    setReviews((prev) => {
      const exists = prev.some((r) => r.id === updated.id);
      if (exists) {
        return prev.map((r) => (r.id === updated.id ? updated : r));
      }
      return [updated, ...prev];
    });
    setView('list');
  };

  const handleDeleteReview = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Deseja realmente excluir esta avaliação?')) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setSelectedForShare((prev) => prev.filter((item) => item !== id));
    }
  };

  const toggleFlavor = (stage: TastingStage, flavor: string) => {
    setCurrentReview((prev) => {
      const currentStages = getReviewStageFlavors(prev);
      const stageList = currentStages[stage] || [];
      const exists = stageList.includes(flavor);
      const updatedStageList = exists
        ? stageList.filter((f) => f !== flavor)
        : [...stageList, flavor];

      const updatedStages: StageFlavors = {
        ...currentStages,
        [stage]: updatedStageList,
      };

      const combined = Array.from(
        new Set([
          ...updatedStages.initial,
          ...updatedStages.firstThird,
          ...updatedStages.secondThird,
          ...updatedStages.lastThird,
        ])
      );

      return {
        ...prev,
        flavorsByStage: updatedStages,
        selectedFlavors: combined,
      };
    });
  };

  const handleCopyFormattedSummary = async () => {
    const lines = [
      `🔥 *DIÁRIO DE DEGUSTAÇÃO DE CHARUTO*`,
      `*Charuto:* ${currentReview.name || 'Não informado'}`,
      currentReview.origin ? `*Procedência:* ${currentReview.origin}` : null,
      currentReview.vitola ? `*Bitola:* ${currentReview.vitola}` : null,
      currentReview.date ? `*Data:* ${currentReview.date}` : null,
      currentReview.price ? `*Preço:* R$ ${currentReview.price}` : null,
      currentReview.reviewer ? `*Avaliador:* ${currentReview.reviewer}` : null,
      ``,
      `📊 *PONTUAÇÃO FINAL: ${totalScore}/100 (${classification.label})*`,
      `• Construção e aparência: ${currentReview.construction.score}/10`,
      `• Degustação a frio: ${currentReview.coldDraw.score}/10`,
      `• Primeiro terço: ${currentReview.firstThird.score}/15`,
      `• Segundo terço: ${currentReview.secondThird.score}/15`,
      `• Último terço: ${currentReview.lastThird.score}/15`,
      `• Características da fumaça: ${currentReview.smoke.score}/10`,
      `• Fluxo e combustão: ${currentReview.drawAndBurn.score}/10`,
      `• Complexidade e equilíbrio: ${currentReview.complexity.score}/10`,
      `• Experiência geral: ${currentReview.overall.score}/5`,
      ...(() => {
        const stages = getReviewStageFlavors(currentReview);
        const stageLines = TASTING_STAGES.map((s) =>
          stages[s.key].length > 0
            ? `• ${s.label}: ${stages[s.key].join(', ')}`
            : null
        ).filter(Boolean) as string[];
        if (stageLines.length > 0) {
          return [`\n🎡 *Notas Sensoriais por Etapa:*`, ...stageLines];
        }
        return currentReview.selectedFlavors.length > 0
          ? [`\n🎡 *Notas Sensoriais:* ${currentReview.selectedFlavors.join(', ')}`]
          : [];
      })(),
      currentReview.drinkPairing
        ? `🥃 *Harmonização:* ${currentReview.drinkPairing}`
        : null,
      currentReview.duration ? `⏱️ *Duração:* ${currentReview.duration}` : null,
      currentReview.perceivedStrength
        ? `💪 *Intensidade:* ${currentReview.perceivedStrength}`
        : null,
    ].filter((l) => l !== null);

    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const handleImportReviews = (imported: CigarReview[]) => {
    setReviews((prev) => {
      const map = new Map(prev.map((item) => [item.id, item]));
      imported.forEach((item) => {
        map.set(item.id || crypto.randomUUID(), {
          ...createEmptyReview(),
          ...item,
        });
      });
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    });
  };

  const toggleSelectForShare = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedForShare((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredReviews = reviews.filter((r) => {
    const q = searchTerm.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.origin.toLowerCase().includes(q) ||
      r.vitola.toLowerCase().includes(q) ||
      (r.reviewer && r.reviewer.toLowerCase().includes(q)) ||
      r.selectedFlavors.some((f) => f.toLowerCase().includes(q))
    );
  });

  if (!loaded) return null;

  return (
    <div className="min-h-screen bg-[#11100F] text-stone-100 pb-24">
      <header className="sticky top-0 z-30 bg-[#11100F]/90 backdrop-blur-md border-b border-stone-800/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div
            onClick={() => setView('list')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold leading-tight text-stone-100">
                Diário de Degustação
              </h1>
              <p className="text-[11px] text-stone-400 hidden sm:block">
                Ficha individual de avaliação sensorial
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsShareOpen(true)}
              className="flex items-center gap-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs sm:text-sm font-medium px-3 py-2 rounded-xl border border-stone-700 transition"
            >
              <Share2 className="w-4 h-4 text-amber-400" />
              <span>
                Trocar / Exportar
                {selectedForShare.length > 0 ? ` (${selectedForShare.length})` : ''}
              </span>
            </button>

            {view === 'list' && (
              <button
                type="button"
                onClick={handleNewReview}
                className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl transition shadow-lg shadow-amber-950/30"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Ficha</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
        {view === 'list' ? (
          <div className="space-y-6">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por marca, país, bitola, sabor ou amigo..."
                className="w-full bg-[#191816] border border-stone-800 rounded-2xl pl-10 pr-4 py-3 text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-600"
              />
            </div>

            {filteredReviews.length === 0 ? (
              <div className="bg-[#181715] border border-stone-800/80 rounded-3xl p-10 text-center space-y-4">
                <p className="text-stone-300 font-medium">
                  {reviews.length === 0
                    ? 'Nenhuma degustação registrada ainda.'
                    : 'Nenhum charuto encontrado para essa busca.'}
                </p>
                <p className="text-sm text-stone-500 max-w-md mx-auto">
                  Registre sua primeira avaliação sensorial em 100 pontos ou importe as fichas compartilhadas por um amigo.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={handleNewReview}
                    className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm px-5 py-2.5 rounded-xl transition"
                  >
                    + Avaliar Primeiro Charuto
                  </button>
                  <button
                    onClick={() => setIsShareOpen(true)}
                    className="bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-sm px-5 py-2.5 rounded-xl transition"
                  >
                    Importar de Amigo
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReviews.map((item) => {
                  const score = calculateTotalScore(item);
                  const status = getScoreClassification(score);
                  const isSelected = selectedForShare.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleEditReview(item)}
                      className={`group bg-[#191816] border rounded-2xl p-4 cursor-pointer transition hover:border-amber-600/60 flex flex-col justify-between gap-3 ${
                        isSelected ? 'border-amber-500/70' : 'border-stone-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={(e) => toggleSelectForShare(item.id, e)}
                            title="Selecionar para exportar"
                            className="mt-0.5 text-stone-500 hover:text-amber-400"
                          >
                            {isSelected ? (
                              <CheckSquare className="w-5 h-5 text-amber-500" />
                            ) : (
                              <Square className="w-5 h-5" />
                            )}
                          </button>
                          <div className="min-w-0">
                            <h3 className="font-bold text-stone-100 truncate group-hover:text-amber-300 transition">
                              {item.name}
                            </h3>
                            <p className="text-xs text-stone-400 mt-0.5">
                              {[item.origin, item.vitola, item.date]
                                .filter(Boolean)
                                .join(' • ') || 'Sem detalhes adicionais'}
                            </p>
                            {item.reviewer && (
                              <span className="inline-block mt-1 text-[11px] bg-stone-800 text-stone-300 px-2 py-0.5 rounded-md">
                                Avaliado por: {item.reviewer}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xl font-extrabold text-amber-400 tabular-nums">
                            {score}
                            <span className="text-xs font-normal text-stone-500">
                              /100
                            </span>
                          </div>
                          <span className={`text-[11px] font-medium ${status.color}`}>
                            {status.label}
                          </span>
                        </div>
                      </div>

                      {item.selectedFlavors.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {item.selectedFlavors.slice(0, 6).map((flavor) => (
                            <span
                              key={flavor}
                              className="text-[11px] bg-stone-800/90 text-stone-300 px-2 py-0.5 rounded-full"
                            >
                              {flavor}
                            </span>
                          ))}
                          {item.selectedFlavors.length > 6 && (
                            <span className="text-[11px] text-stone-500 px-1">
                              +{item.selectedFlavors.length - 6}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-stone-800/70 text-xs text-stone-500">
                        <span>
                          {item.price ? `R$ ${item.price}` : 'Preço n/d'}
                          {item.duration ? ` • ${item.duration}` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteReview(item.id, e)}
                          className="p-1.5 text-stone-500 hover:text-red-400 rounded-lg hover:bg-stone-800 transition"
                          title="Excluir avaliação"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSaveReview} className="space-y-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setView('list')}
                className="flex items-center gap-1.5 text-sm text-stone-400 hover:text-white transition"
              >
                <ArrowLeft className="w-4 h-4" /> Voltar para lista
              </button>
              <span className="text-xs text-stone-500">
                Ficha individual de avaliação sensorial
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                <section className="bg-[#1C1B19] border border-stone-800 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-stone-400 mb-1.5">
                        Nome do charuto *
                      </label>
                      <input
                        type="text"
                        required
                        value={currentReview.name}
                        onChange={(e) =>
                          setCurrentReview({ ...currentReview, name: e.target.value })
                        }
                        placeholder="Marca e modelo (ex: Cohiba Siglo VI)"
                        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-400 mb-1.5">
                        Seu nome (opcional)
                      </label>
                      <input
                        type="text"
                        value={currentReview.reviewer || ''}
                        onChange={(e) =>
                          setCurrentReview({
                            ...currentReview,
                            reviewer: e.target.value,
                          })
                        }
                        placeholder="Ex: Bruno"
                        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-400 mb-1.5">
                        Procedência
                      </label>
                      <input
                        type="text"
                        value={currentReview.origin}
                        onChange={(e) =>
                          setCurrentReview({
                            ...currentReview,
                            origin: e.target.value,
                          })
                        }
                        placeholder="País (ex: Cuba, Nicarágua)"
                        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-400 mb-1.5">
                        Bitola
                      </label>
                      <input
                        type="text"
                        value={currentReview.vitola}
                        onChange={(e) =>
                          setCurrentReview({
                            ...currentReview,
                            vitola: e.target.value,
                          })
                        }
                        placeholder="Formato (ex: Robusto, Toro)"
                        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-400 mb-1.5">
                        Data
                      </label>
                      <input
                        type="date"
                        value={currentReview.date}
                        onChange={(e) =>
                          setCurrentReview({ ...currentReview, date: e.target.value })
                        }
                        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-400 mb-1.5">
                        Preço (R$)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={currentReview.price}
                        onChange={(e) =>
                          setCurrentReview({ ...currentReview, price: e.target.value })
                        }
                        placeholder="0,00"
                        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </section>

                <CriterionInput
                  label="Construção e aparência"
                  max={10}
                  value={currentReview.construction}
                  onChange={(construction) =>
                    setCurrentReview({ ...currentReview, construction })
                  }
                  placeholder="Capa, textura, veios, firmeza ao toque..."
                />

                <CriterionInput
                  label="Degustação a frio"
                  max={10}
                  value={currentReview.coldDraw}
                  onChange={(coldDraw) =>
                    setCurrentReview({ ...currentReview, coldDraw })
                  }
                  placeholder="Aromas no pé/capa e sabores antes de acender..."
                />

                <CriterionInput
                  label="Primeiro terço"
                  max={15}
                  value={currentReview.firstThird}
                  onChange={(firstThird) =>
                    setCurrentReview({ ...currentReview, firstThird })
                  }
                  placeholder="Acendimento, primeiras notas e evolução inicial..."
                />

                <CriterionInput
                  label="Segundo terço"
                  max={15}
                  value={currentReview.secondThird}
                  onChange={(secondThird) =>
                    setCurrentReview({ ...currentReview, secondThird })
                  }
                  placeholder="Corpo, transição de sabores, cremosidade..."
                />

                <CriterionInput
                  label="Último terço"
                  max={15}
                  value={currentReview.lastThird}
                  onChange={(lastThird) =>
                    setCurrentReview({ ...currentReview, lastThird })
                  }
                  placeholder="Finalização, aquecimento, retrogosto..."
                />

                <CriterionInput
                  label="Características da fumaça"
                  max={10}
                  value={currentReview.smoke}
                  onChange={(smoke) =>
                    setCurrentReview({ ...currentReview, smoke })
                  }
                  placeholder="Volume, densidade, aroma no ambiente..."
                />

                <CriterionInput
                  label="Fluxo e combustão"
                  max={10}
                  value={currentReview.drawAndBurn}
                  onChange={(drawAndBurn) =>
                    setCurrentReview({ ...currentReview, drawAndBurn })
                  }
                  placeholder="Tiragem, linha de queima, necessidade de correção..."
                />

                <CriterionInput
                  label="Complexidade e equilíbrio"
                  max={10}
                  value={currentReview.complexity}
                  onChange={(complexity) =>
                    setCurrentReview({ ...currentReview, complexity })
                  }
                  placeholder="Harmonia entre força, notas e transições..."
                />

                <CriterionInput
                  label="Experiência geral"
                  max={5}
                  value={currentReview.overall}
                  onChange={(overall) =>
                    setCurrentReview({ ...currentReview, overall })
                  }
                  placeholder="Impressão global e custo-benefício..."
                />
              </div>

              <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
                <section className="bg-[#1C1B19] border border-stone-800 rounded-2xl p-4 sm:p-5 space-y-3.5">
                  <h2 className="text-base font-bold text-stone-100">
                    Condições da degustação
                  </h2>

                  <div>
                    <label className="block text-xs text-stone-400 mb-1">
                      Ambiente e clima
                    </label>
                    <input
                      type="text"
                      value={currentReview.environment}
                      onChange={(e) =>
                        setCurrentReview({
                          ...currentReview,
                          environment: e.target.value,
                        })
                      }
                      placeholder="Ex: Varanda aberta, noite fresca, 20°C"
                      className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-stone-400 mb-1">
                      Bebida e temperatura
                    </label>
                    <input
                      type="text"
                      value={currentReview.drinkPairing}
                      onChange={(e) =>
                        setCurrentReview({
                          ...currentReview,
                          drinkPairing: e.target.value,
                        })
                      }
                      placeholder="Ex: Café espresso, Bourbon, Água com gás"
                      className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-stone-400 mb-1">
                      Armazenamento
                    </label>
                    <input
                      type="text"
                      value={currentReview.storage}
                      onChange={(e) =>
                        setCurrentReview({
                          ...currentReview,
                          storage: e.target.value,
                        })
                      }
                      placeholder="Ex: Umidor 69% UR / 21°C (6 meses)"
                      className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-stone-400 mb-1">
                        Duração
                      </label>
                      <input
                        type="text"
                        value={currentReview.duration}
                        onChange={(e) =>
                          setCurrentReview({
                            ...currentReview,
                            duration: e.target.value,
                          })
                        }
                        placeholder="Ex: 1h 20min"
                        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3.5 py-2 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-stone-400 mb-1">
                        Intensidade percebida
                      </label>
                      <select
                        value={currentReview.perceivedStrength}
                        onChange={(e) =>
                          setCurrentReview({
                            ...currentReview,
                            perceivedStrength: e.target
                              .value as CigarReview['perceivedStrength'],
                          })
                        }
                        className="w-full bg-[#141312] border border-stone-800 rounded-xl px-3 py-2 text-sm text-stone-100 focus:outline-none focus:border-amber-500"
                      >
                        <option value="">Selecionar...</option>
                        <option value="Suave">Suave</option>
                        <option value="Suave a Médio">Suave a Médio</option>
                        <option value="Médio">Médio</option>
                        <option value="Médio a Forte">Médio a Forte</option>
                        <option value="Forte">Forte</option>
                      </select>
                    </div>
                  </div>
                </section>

                <section className="bg-[#1C1B19] border border-amber-700/40 rounded-2xl p-5 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-stone-400">
                        Pontuação final
                      </p>
                      <p className="text-3xl font-extrabold text-amber-400 tabular-nums mt-0.5">
                        {totalScore}
                        <span className="text-base font-normal text-stone-400">
                          /100
                        </span>
                      </p>
                    </div>
                    <span className={`text-sm font-semibold ${classification.color}`}>
                      {classification.label}
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-300"
                      style={{ width: `${Math.min(100, totalScore)}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyFormattedSummary}
                      className="flex items-center justify-center gap-2 bg-stone-800 hover:bg-stone-700 text-stone-100 text-sm font-semibold py-3 px-4 rounded-xl transition"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" /> Copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" /> Copiar avaliação
                        </>
                      )}
                    </button>

                    <button
                      type="submit"
                      className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-stone-950 text-sm font-bold py-3 px-4 rounded-xl transition"
                    >
                      <Save className="w-4 h-4" /> Salvar Ficha
                    </button>
                  </div>
                </section>

                <section className="bg-[#1C1B19] border border-stone-800 rounded-2xl p-5 space-y-4">
                  <h2 className="text-base font-bold text-stone-100">
                    Roda de referência sensorial
                  </h2>
                  <FlavorWheel
                    flavorsByStage={getReviewStageFlavors(currentReview)}
                    onToggleFlavor={toggleFlavor}
                  />
                </section>

                <section className="bg-[#1C1B19] border border-stone-800 rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-stone-200">
                    Links de referência
                  </h3>
                  <div className="divide-y divide-stone-800 text-xs">
                    {[
                      {
                        name: 'Cigar Aficionado',
                        url: 'https://www.cigaraficionado.com',
                        rating: '9,5/10',
                      },
                      {
                        name: 'Halfwheel',
                        url: 'https://halfwheel.com',
                        rating: '9,3/10',
                      },
                      {
                        name: 'Cigar Journal',
                        url: 'https://www.cigarjournal.com',
                        rating: '9,0/10',
                      },
                    ].map((ref) => (
                      <a
                        key={ref.name}
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 flex items-center justify-between text-stone-300 hover:text-amber-400 transition"
                      >
                        <span className="flex items-center gap-1.5 font-medium">
                          {ref.name} <ExternalLink className="w-3 h-3 opacity-60" />
                        </span>
                        <span className="text-stone-400">{ref.rating}</span>
                      </a>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </form>
        )}
      </main>

      {isShareOpen && (
        <ShareModal
          reviews={reviews}
          initialSelectedIds={
            view === 'form' ? [currentReview.id] : selectedForShare
          }
          onClose={() => setIsShareOpen(false)}
          onImportReviews={handleImportReviews}
        />
      )}
    </div>
  );
}
