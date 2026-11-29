import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Search,
  Send,
  Sliders,
} from 'lucide-react';
import {
  BodyMeasurements,
  Brand,
  CLOTHING_CATEGORIES,
  ClothingCategory,
  FitPreference,
  Gender,
  MeasurementProfile,
  MeasurementUnit,
  SizeChart,
} from '../types/sizing';
import {
  calculateSizeRecommendation,
  formatLength,
  getChartsForBrandCategory,
} from '../lib/sizingEngine';
import { BrandMark } from './BrandMark';

interface SizeFinderViewProps {
  brands: Brand[];
  charts: SizeChart[];
  activeProfile: MeasurementProfile;
  initialBrandId?: string;
  onTrackBrandView: (brandId: string) => void;
  onLogRecommendation: (brandId: string, category: ClothingCategory, gender: Gender, size: string) => void;
  onGoToMeasure: () => void;
}

export const SizeFinderView: React.FC<SizeFinderViewProps> = ({
  brands,
  charts,
  activeProfile,
  initialBrandId,
  onTrackBrandView,
  onLogRecommendation,
  onGoToMeasure,
}) => {
  const [selectedBrandId, setSelectedBrandId] = useState<string>(initialBrandId || 'nike');
  const [category, setCategory] = useState<ClothingCategory>('T-shirts');
  const [gender, setGender] = useState<Gender>(activeProfile.gender);
  const [fitPreference, setFitPreference] = useState<FitPreference>(activeProfile.fitPreference);
  const [unit, setUnit] = useState<MeasurementUnit>(activeProfile.unit);
  const [brandSearch, setBrandSearch] = useState('');
  const [marketFilter, setMarketFilter] = useState<'All' | 'India' | 'International'>('All');
  const [selectedChartId, setSelectedChartId] = useState<string>('');

  // Quick inline measurement override state (starts from activeProfile)
  const [measurements, setMeasurements] = useState<BodyMeasurements>(activeProfile.measurements);

  // AI Fit Assistant state
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setGender(activeProfile.gender);
    setFitPreference(activeProfile.fitPreference);
    setUnit(activeProfile.unit);
    setMeasurements(activeProfile.measurements);
  }, [activeProfile.id, activeProfile.measurements, activeProfile.gender, activeProfile.fitPreference, activeProfile.unit]);

  useEffect(() => {
    if (initialBrandId) {
      setSelectedBrandId(initialBrandId);
    }
  }, [initialBrandId]);

  const filteredBrands = useMemo(() => {
    return brands.filter((b) => {
      if (marketFilter !== 'All' && b.market !== marketFilter) return false;
      if (brandSearch.trim()) {
        return b.name.toLowerCase().includes(brandSearch.trim().toLowerCase());
      }
      return true;
    });
  }, [brands, marketFilter, brandSearch]);

  const selectedBrand = useMemo(
    () => brands.find((b) => b.id === selectedBrandId) || brands[0],
    [brands, selectedBrandId]
  );

  const productCharts = useMemo(
    () => getChartsForBrandCategory(charts, selectedBrand.id, category, gender),
    [charts, selectedBrand.id, category, gender]
  );

  useEffect(() => {
    setSelectedChartId(productCharts[0]?.id || '');
  }, [selectedBrand.id, category, gender, productCharts.length]);

  const recommendation = useMemo(
    () =>
      calculateSizeRecommendation({
        brand: selectedBrand,
        charts,
        category,
        gender,
        measurements,
        fitPreference,
        preferredChartId: selectedChartId || undefined,
      }),
    [selectedBrand, charts, category, gender, measurements, fitPreference, selectedChartId]
  );

  useEffect(() => {
    onTrackBrandView(selectedBrand.id);
    if (recommendation.status === 'recommended' && recommendation.recommendedSize) {
      onLogRecommendation(selectedBrand.id, category, gender, recommendation.recommendedSize);
    }
  }, [selectedBrand.id, category, gender, recommendation.recommendedSize]);

  const askAiAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/fit-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: aiQuestion,
          context: {
            brand: selectedBrand.name,
            category,
            gender,
            fitPreference,
            recommendedSize: recommendation.recommendedSize || 'Unavailable',
            measurementsCm: measurements,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'Could not reach the Fit Assistant.');
      } else {
        setAiAnswer(data.answer);
      }
    } catch {
      setAiError('Network error while contacting the Fit Assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
            Universal Size Recommendation Engine
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Find Your Verified Brand Size
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Using profile <span className="font-medium text-zinc-950 dark:text-white">{activeProfile.label}</span> ·{' '}
            Chest/Bust {formatLength(measurements.chestCm, unit)} · Waist {formatLength(measurements.waistCm, unit)} · Hip {formatLength(measurements.hipCm, unit)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onGoToMeasure}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            Edit Measurements
          </button>
          <button
            type="button"
            onClick={() => setAssistantOpen((v) => !v)}
            className="px-3.5 py-2 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>AI Fit Assistant</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls: Brand Selector + Category + Fit */}
        <div className="lg:col-span-4 space-y-6 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-5">
          {/* Gender & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-[11px] font-medium text-zinc-500 mb-1">Line</span>
              <div className="flex p-1 bg-zinc-100 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                {(['men', 'women'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      gender === g
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                        : 'text-zinc-500'
                    }`}
                  >
                    {g === 'men' ? 'Men' : 'Women'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-zinc-500 mb-1">Display Unit</span>
              <div className="flex p-1 bg-zinc-100 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                {(['cm', 'in'] as MeasurementUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      unit === u
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                        : 'text-zinc-500'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Brand Search & Market Filter */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-950 dark:text-white">1. Select Brand</span>
              <div className="flex items-center gap-1">
                {(['All', 'India', 'International'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMarketFilter(m)}
                    className={`px-2 py-0.5 text-[11px] rounded-md transition-colors cursor-pointer ${
                      marketFilter === m
                        ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-medium'
                        : 'text-zinc-500 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                placeholder="Search Nike, Zudio, Zara, Biba..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
              {filteredBrands.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBrandId(b.id)}
                  className={`w-full px-3 py-2 rounded-lg flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                    b.id === selectedBrand.id
                      ? 'bg-violet-50 dark:bg-violet-950/40 border border-violet-600 text-zinc-950 dark:text-white'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60 border border-transparent text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BrandMark brand={b} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{b.name}</div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {b.country} · {b.sizingRegion}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Clothing Category */}
          <div className="space-y-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <span className="block text-xs font-semibold text-zinc-950 dark:text-white">
              2. Clothing Category
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {CLOTHING_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                    category === cat
                      ? 'border-violet-700 bg-violet-700 text-white'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Fit Preference */}
          <div className="space-y-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <span className="block text-xs font-semibold text-zinc-950 dark:text-white">
              3. Fit Preference
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(['slim', 'regular', 'relaxed', 'oversized'] as FitPreference[]).map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => setFitPreference(fit)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border capitalize transition-colors cursor-pointer ${
                    fitPreference === fit
                      ? 'border-zinc-950 dark:border-white bg-zinc-950 dark:bg-white text-white dark:text-zinc-950'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  {fit} Fit
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Result Canvas */}
        <div className="lg:col-span-8 space-y-6">
          {/* Product-specific selector when multiple charts exist */}
          {productCharts.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-zinc-500">Product-specific chart:</span>
              {productCharts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedChartId(c.id)}
                  className={`px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer ${
                    selectedChartId === c.id
                      ? 'border-violet-700 bg-violet-50 dark:bg-violet-950/40 text-violet-800 dark:text-violet-300'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {c.productLine}
                </button>
              ))}
            </div>
          )}

          {/* Recommendation Card */}
          <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-4">
                <BrandMark brand={selectedBrand} size="lg" />
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {selectedBrand.market} · {selectedBrand.country} · {gender === 'women' ? "Women's" : "Men's"} {category}
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white">
                    {selectedBrand.name}
                  </h2>
                  {recommendation.productLine && (
                    <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                      Product Line: {recommendation.productLine}
                    </div>
                  )}
                </div>
              </div>

              <a
                href={selectedBrand.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Shop {selectedBrand.name}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {recommendation.status === 'missing_chart' && (
              <div className="py-8 text-center space-y-3">
                <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
                <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
                  Size chart not yet available.
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                  {recommendation.explanation}
                </p>
              </div>
            )}

            {recommendation.status === 'insufficient_measurements' && (
              <div className="py-8 text-center space-y-3">
                <Sliders className="w-8 h-8 text-violet-700 dark:text-violet-400 mx-auto" />
                <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
                  Additional Measurement Needed
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                  {recommendation.explanation}
                </p>
                <button
                  type="button"
                  onClick={onGoToMeasure}
                  className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-medium cursor-pointer"
                >
                  Add Missing Measurements
                </button>
              </div>
            )}

            {recommendation.status === 'recommended' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="space-y-1">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">Recommended Size</div>
                    <div className="font-display text-5xl font-semibold tabular-nums text-violet-700 dark:text-violet-400">
                      {recommendation.recommendedSize}
                    </div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-400 capitalize">
                      {fitPreference} Fit calibrated
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">Fit Confidence</div>
                    <div className="font-display text-3xl font-semibold tabular-nums text-zinc-950 dark:text-white">
                      {recommendation.fitConfidence}%
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-violet-700 dark:bg-violet-500 rounded-full"
                        style={{ width: `${recommendation.fitConfidence}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">Closest Alternative</div>
                    {recommendation.closestAlternative ? (
                      <>
                        <div className="font-display text-2xl font-semibold tabular-nums text-zinc-950 dark:text-white">
                          {recommendation.closestAlternative.size}
                        </div>
                        <div className="text-xs text-zinc-600 dark:text-zinc-400">
                          {recommendation.closestAlternative.direction}
                        </div>
                      </>
                    ) : (
                      <div className="text-sm text-zinc-500">Single exact band match</div>
                    )}
                  </div>
                </div>

                {/* Why This Size */}
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                  <div className="text-xs font-semibold text-zinc-950 dark:text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-violet-700 dark:text-violet-400" />
                    <span>Why This Size Was Recommended</span>
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {recommendation.explanation}
                  </p>
                  {recommendation.closestAlternative && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Alternative note: {recommendation.closestAlternative.reason}
                    </p>
                  )}
                </div>

                {/* Global Size Conversion Matrix */}
                {recommendation.globalEquivalents && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Global Size Conversion (India · US · UK · EU)
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {(['IN', 'US', 'UK', 'EU'] as const).map((region) => (
                        <div
                          key={region}
                          className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 text-center"
                        >
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{region}</div>
                          <div className="font-mono text-sm font-semibold tabular-nums text-zinc-950 dark:text-white mt-0.5">
                            {recommendation.globalEquivalents![region]}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Measurement Compatibility Table */}
                <div className="space-y-3">
                  <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Measurement Compatibility Breakdown
                  </div>
                  <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950">
                          <th className="py-2.5 px-4 font-medium">Body Axis</th>
                          <th className="py-2.5 px-4 font-medium">Your Measure</th>
                          <th className="py-2.5 px-4 font-medium">Brand {recommendation.recommendedSize} Range</th>
                          <th className="py-2.5 px-4 font-medium">Fit Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                        {recommendation.compatibilityBreakdown.map((row) => (
                          <tr key={row.key}>
                            <td className="py-2.5 px-4 font-medium text-zinc-950 dark:text-white">
                              {row.label}
                            </td>
                            <td className="py-2.5 px-4 font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                              {formatLength(row.userValueCm, unit)}
                            </td>
                            <td className="py-2.5 px-4 font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                              {formatLength(row.chartMinCm, unit)} – {formatLength(row.chartMaxCm, unit)}
                            </td>
                            <td className="py-2.5 px-4">
                              <span
                                className={`font-medium ${
                                  row.status === 'Ideal'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : row.status === 'Out of Range'
                                      ? 'text-rose-700 dark:text-rose-400'
                                      : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Verification Meta */}
                {recommendation.verificationMeta && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span>
                      Chart Verified: {recommendation.verificationMeta.verificationDate}
                    </span>
                    <a
                      href={recommendation.verificationMeta.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-zinc-950 dark:hover:text-white underline"
                    >
                      Reference Brand Size Chart
                    </a>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Optional AI Measurement & Fit Assistant Drawer */}
          {assistantOpen && (
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
                    FITMATCH AI Specialist
                  </div>
                  <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                    Ask About Fit, Tape Technique, or Borderline Sizes
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAssistantOpen(false)}
                  className="text-xs text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>

              <form onSubmit={askAiAssistant} className="flex gap-2">
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder={`e.g. Should I size up in ${selectedBrand.name} ${category} for layering?`}
                  maxLength={400}
                  className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-600"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{aiLoading ? 'Thinking...' : 'Ask'}</span>
                </button>
              </form>

              {aiError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{aiError}</p>
              )}
              {aiAnswer && (
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {aiAnswer}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
