import React, { useMemo, useState } from 'react';
import { Bookmark, Check, ExternalLink, Plus } from 'lucide-react';
import {
  Brand,
  CLOTHING_CATEGORIES,
  ClothingCategory,
  FitPreference,
  Gender,
  MeasurementProfile,
  SavedComparison,
  SizeChart,
} from '../types/sizing';
import { calculateSizeRecommendation } from '../lib/sizingEngine';
import { BrandMark } from './BrandMark';

interface CompareDashboardProps {
  brands: Brand[];
  charts: SizeChart[];
  activeProfile: MeasurementProfile;
  onSaveComparison: (params: {
    title: string;
    profileId: string;
    category: ClothingCategory;
    gender: Gender;
    fitPreference: FitPreference;
    brandIds: string[];
    resultsSummary: SavedComparison['resultsSummary'];
  }) => Promise<void>;
  onSelectBrandInFinder: (brandId: string) => void;
}

const DEFAULT_COMPARE_IDS = ['nike', 'adidas', 'puma', 'zara', 'hm', 'levis', 'zudio', 'allen-solly'];

export const CompareDashboard: React.FC<CompareDashboardProps> = ({
  brands,
  charts,
  activeProfile,
  onSaveComparison,
  onSelectBrandInFinder,
}) => {
  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>(DEFAULT_COMPARE_IDS);
  const [category, setCategory] = useState<ClothingCategory>('T-shirts');
  const [gender, setGender] = useState<Gender>(activeProfile.gender);
  const [fitPreference, setFitPreference] = useState<FitPreference>(activeProfile.fitPreference);
  const [saveTitle, setSaveTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const toggleBrand = (id: string) => {
    setSavedNotice(null);
    setSelectedBrandIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((b) => b !== id)
          : prev
        : prev.length < 15
          ? [...prev, id]
          : prev
    );
  };

  const rows = useMemo(() => {
    return selectedBrandIds
      .map((id) => brands.find((b) => b.id === id))
      .filter((b): b is Brand => Boolean(b))
      .map((brand) => {
        const rec = calculateSizeRecommendation({
          brand,
          charts,
          category,
          gender,
          measurements: activeProfile.measurements,
          fitPreference,
        });
        return { brand, rec };
      });
  }, [selectedBrandIds, brands, charts, category, gender, activeProfile.measurements, fitPreference]);

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(null);
    try {
      const title =
        saveTitle.trim() || `${gender === 'women' ? "Women's" : "Men's"} ${category} (${fitPreference} fit)`;
      await onSaveComparison({
        title,
        profileId: activeProfile.id,
        category,
        gender,
        fitPreference,
        brandIds: selectedBrandIds,
        resultsSummary: rows.map((r) => ({
          brandId: r.brand.id,
          brandName: r.brand.name,
          recommendedSize: r.rec.recommendedSize || 'N/A',
          fitConfidence: r.rec.fitConfidence || 0,
        })),
      });
      setSaveTitle('');
      setSavedNotice('Comparison snapshot saved to your Dashboard.');
    } catch (err) {
      setSavedNotice(err instanceof Error ? err.message : 'Unable to save comparison.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
            Cross-Brand Matrix
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Brand Comparison Dashboard
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Compare verified sizes side by side for profile{' '}
            <span className="font-medium text-zinc-950 dark:text-white">{activeProfile.label}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={saveTitle}
            onChange={(e) => setSaveTitle(e.target.value)}
            placeholder="Comparison name (optional)"
            maxLength={100}
            className="px-3 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
          />
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-violet-700 hover:bg-violet-600 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Comparison'}</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <Check className="w-4 h-4 text-violet-700 dark:text-violet-400" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Controls Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-5">
        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            Clothing Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ClothingCategory)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
          >
            {CLOTHING_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            Gender Line
          </label>
          <div className="flex p-1 bg-zinc-100 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
            {(['men', 'women'] as Gender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  gender === g
                    ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                    : 'text-zinc-500'
                }`}
              >
                {g === 'men' ? "Men's" : "Women's"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
            Fit Preference
          </label>
          <select
            value={fitPreference}
            onChange={(e) => setFitPreference(e.target.value as FitPreference)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white capitalize"
          >
            <option value="slim">Slim Fit</option>
            <option value="regular">Regular Fit</option>
            <option value="relaxed">Relaxed Fit</option>
            <option value="oversized">Oversized Fit</option>
          </select>
        </div>
      </div>

      {/* Multi-Brand Picker */}
      <div className="space-y-2.5">
        <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Select up to 15 brands to compare ({selectedBrandIds.length} active):
        </div>
        <div className="flex flex-wrap gap-2">
          {brands.map((b) => {
            const active = selectedBrandIds.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => toggleBrand(b.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'border-violet-700 bg-violet-700 text-white'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
                }`}
              >
                {active ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                <span>{b.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                <th className="py-3.5 px-5">Brand</th>
                <th className="py-3.5 px-4">Market / Region</th>
                <th className="py-3.5 px-4">Product Chart</th>
                <th className="py-3.5 px-4">Recommended Size</th>
                <th className="py-3.5 px-4">Confidence</th>
                <th className="py-3.5 px-4">IN / US / UK / EU</th>
                <th className="py-3.5 px-4">Compatibility Note</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
              {rows.map(({ brand, rec }) => (
                <tr
                  key={brand.id}
                  className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                >
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <BrandMark brand={brand} size="sm" />
                      <span className="font-semibold text-zinc-950 dark:text-white whitespace-nowrap">
                        {brand.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    {brand.market} · {brand.sizingRegion}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 max-w-[180px] truncate">
                    {rec.productLine || '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    {rec.status === 'recommended' ? (
                      <span className="font-display text-lg font-semibold tabular-nums text-violet-700 dark:text-violet-400">
                        {rec.recommendedSize}
                      </span>
                    ) : (
                      <span className="text-zinc-500">
                        {rec.status === 'missing_chart' ? 'Chart unavailable' : 'Needs measurement'}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                    {rec.fitConfidence ? `${rec.fitConfidence}%` : '—'}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    {rec.globalEquivalents
                      ? `${rec.globalEquivalents.IN} / ${rec.globalEquivalents.US} / ${rec.globalEquivalents.UK} / ${rec.globalEquivalents.EU}`
                      : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 max-w-[260px]">
                    {rec.status === 'recommended' && rec.compatibilityBreakdown[0]
                      ? `${rec.compatibilityBreakdown[0].label}: ${rec.compatibilityBreakdown[0].status}`
                      : rec.explanation}
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectBrandInFinder(brand.id)}
                        className="text-violet-700 dark:text-violet-400 font-medium hover:underline cursor-pointer"
                      >
                        Inspect
                      </button>
                      <a
                        href={brand.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-500 hover:text-zinc-950 dark:hover:text-white inline-flex items-center"
                        aria-label={`Visit ${brand.name}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
