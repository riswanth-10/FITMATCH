import React, { useMemo, useState } from 'react';
import {
  LogOut,
  Moon,
  Sun,
  Trash2,
  User as UserIcon,
  History,
  Bookmark,
  Ruler,
} from 'lucide-react';
import {
  Brand,
  FitPreference,
  MeasurementHistoryEntry,
  MeasurementProfile,
  MeasurementUnit,
  SavedComparison,
  SizeChart,
  UserProfileRecord,
} from '../types/sizing';
import { calculateSizeRecommendation, formatLength } from '../lib/sizingEngine';
import { BrandMark } from './BrandMark';

interface UserDashboardProps {
  isSignedIn: boolean;
  isDemoMode: boolean;
  userRecord: UserProfileRecord | null;
  profiles: MeasurementProfile[];
  activeProfile: MeasurementProfile;
  history: MeasurementHistoryEntry[];
  comparisons: SavedComparison[];
  brands: Brand[];
  charts: SizeChart[];
  recentlyViewedBrandIds: string[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSelectProfile: (profileId: string) => void;
  onDeleteProfile: (profileId: string) => Promise<void>;
  onDeleteHistoryEntry: (entryId: string) => Promise<void>;
  onDeleteComparison: (comparisonId: string) => Promise<void>;
  onUpdateSettings: (updates: {
    displayName: string;
    preferredUnit: MeasurementUnit;
    preferredFit: FitPreference;
  }) => Promise<void>;
  onDeleteAllData: () => Promise<void>;
  onLogout: () => Promise<void>;
  onOpenAuth: () => void;
  onGoToMeasure: () => void;
  onSelectBrandInFinder: (brandId: string) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  isSignedIn,
  isDemoMode,
  userRecord,
  profiles,
  activeProfile,
  history,
  comparisons,
  brands,
  charts,
  recentlyViewedBrandIds,
  darkMode,
  onToggleDarkMode,
  onSelectProfile,
  onDeleteProfile,
  onDeleteHistoryEntry,
  onDeleteComparison,
  onUpdateSettings,
  onDeleteAllData,
  onLogout,
  onOpenAuth,
  onGoToMeasure,
  onSelectBrandInFinder,
}) => {
  const [displayName, setDisplayName] = useState(userRecord?.displayName || 'FITMATCH Guest');
  const [preferredUnit, setPreferredUnit] = useState<MeasurementUnit>(
    userRecord?.preferredUnit || activeProfile.unit
  );
  const [preferredFit, setPreferredFit] = useState<FitPreference>(
    userRecord?.preferredFit || activeProfile.fitPreference
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const quickBrands = useMemo(() => {
    const ids = ['nike', 'adidas', 'zara', 'hm', 'levis', 'zudio', 'allen-solly', 'biba'];
    return ids
      .map((id) => brands.find((b) => b.id === id))
      .filter((b): b is Brand => Boolean(b))
      .map((brand) => {
        const category =
          brand.id === 'levis'
            ? 'Jeans'
            : brand.id === 'biba'
              ? 'Dresses'
              : brand.id === 'allen-solly'
                ? 'Shirts'
                : 'T-shirts';
        const rec = calculateSizeRecommendation({
          brand,
          charts,
          category,
          gender: activeProfile.gender,
          measurements: activeProfile.measurements,
          fitPreference: activeProfile.fitPreference,
        });
        return { brand, category, rec };
      });
  }, [brands, charts, activeProfile]);

  const recentBrands = useMemo(
    () =>
      recentlyViewedBrandIds
        .map((id) => brands.find((b) => b.id === id))
        .filter((b): b is Brand => Boolean(b)),
    [recentlyViewedBrandIds, brands]
  );

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg(null);
    try {
      await onUpdateSettings({ displayName, preferredUnit, preferredFit });
      setSettingsMsg('Preferences saved.');
    } catch (err) {
      setSettingsMsg(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
            {isSignedIn ? 'Signed-In Workspace' : isDemoMode ? 'Demo Workspace (Local Storage)' : 'Member Workspace'}
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            {userRecord?.displayName || 'Your FITMATCH Dashboard'}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {userRecord?.email ? `${userRecord.email} · ` : ''}
            Active profile: {activeProfile.label} ({activeProfile.gender === 'women' ? "Women's" : "Men's"})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-2 cursor-pointer"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {isSignedIn ? (
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 text-white text-xs font-medium cursor-pointer"
            >
              Sign In to Sync Cloud Data
            </button>
          )}
        </div>
      </div>

      {/* Saved Measurement Profiles + Quick Brand Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Saved Profiles */}
        <div className="lg:col-span-5 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white flex items-center gap-2">
              <Ruler className="w-4 h-4 text-violet-700 dark:text-violet-400" />
              <span>Saved Measurement Profiles</span>
            </h2>
            <button
              type="button"
              onClick={onGoToMeasure}
              className="text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Edit / Add
            </button>
          </div>

          <div className="space-y-3">
            {profiles.map((p) => {
              const isActive = p.id === activeProfile.id;
              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-xl border transition-colors ${
                    isActive
                      ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/20'
                      : 'border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProfile(p.id)}
                      className="text-left space-y-1 flex-1 cursor-pointer"
                    >
                      <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                        {p.label}
                        {isActive && (
                          <span className="ml-2 text-[11px] font-medium text-violet-700 dark:text-violet-400">
                            · Active
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
                        {p.gender} · {p.fitPreference} fit · {p.source === 'camera_estimate' ? 'Camera Estimate' : 'Manual'}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-zinc-700 dark:text-zinc-300 pt-1">
                        Chest {formatLength(p.measurements.chestCm, preferredUnit)} · Waist{' '}
                        {formatLength(p.measurements.waistCm, preferredUnit)} · Hip{' '}
                        {formatLength(p.measurements.hipCm, preferredUnit)}
                      </div>
                    </button>

                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(p.id)}
                        className="p-1.5 text-zinc-400 hover:text-rose-600 cursor-pointer"
                        aria-label={`Delete ${p.label}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Instant Recommended Sizes Snapshot */}
        <div className="lg:col-span-7 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Your Recommended Sizes ({activeProfile.label})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Live calculation from your active body measurements across key brands.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quickBrands.map(({ brand, category, rec }) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => onSelectBrandInFinder(brand.id)}
                className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-violet-600 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BrandMark brand={brand} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-zinc-950 dark:text-white truncate">
                      {brand.name}
                    </div>
                    <div className="text-[11px] text-zinc-500">{category}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-display text-lg font-semibold tabular-nums text-violet-700 dark:text-violet-400">
                    {rec.status === 'recommended' ? rec.recommendedSize : '—'}
                  </div>
                  {rec.fitConfidence && (
                    <div className="text-[10px] font-mono tabular-nums text-zinc-500">
                      {rec.fitConfidence}% fit
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Saved Comparisons & Measurement History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Saved Comparisons */}
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-violet-700 dark:text-violet-400" />
            <span>Previously Compared Brands</span>
          </h2>

          {comparisons.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4">
              No saved brand comparisons yet. Save any comparison table from the Compare tab.
            </p>
          ) : (
            <div className="space-y-3">
              {comparisons.map((cmp) => (
                <div
                  key={cmp.id}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                        {cmp.title}
                      </div>
                      <div className="text-xs text-zinc-500">
                        {cmp.category} · {cmp.gender} · {cmp.fitPreference} fit ·{' '}
                        {new Date(cmp.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteComparison(cmp.id)}
                      className="p-1 text-zinc-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete saved comparison"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {cmp.resultsSummary && cmp.resultsSummary.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-zinc-700 dark:text-zinc-300 pt-1">
                      {cmp.resultsSummary.slice(0, 6).map((r) => (
                        <span key={r.brandId}>
                          {r.brandName}: <strong>{r.recommendedSize}</strong>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Measurement History */}
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white flex items-center gap-2">
            <History className="w-4 h-4 text-violet-700 dark:text-violet-400" />
            <span>Measurement History</span>
          </h2>

          {history.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4">
              Your measurement snapshots will appear here each time you save or update a profile.
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-zinc-950 dark:text-white">
                      {entry.profileLabel} · {entry.source === 'camera_estimate' ? 'Camera Estimate' : 'Manual'}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
                      Chest {formatLength(entry.measurements.chestCm, preferredUnit)} · Waist{' '}
                      {formatLength(entry.measurements.waistCm, preferredUnit)} · Hip{' '}
                      {formatLength(entry.measurements.hipCm, preferredUnit)}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {new Date(entry.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteHistoryEntry(entry.id)}
                    className="p-1 text-zinc-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete measurement history snapshot"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recently Viewed Brands + Account & Privacy Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
            Recently Viewed Brands
          </h2>
          {recentBrands.length === 0 ? (
            <p className="text-sm text-zinc-500">
              Brands you inspect in Size Finder will appear here for quick re-entry.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recentBrands.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectBrandInFinder(b.id)}
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-violet-600 flex items-center gap-2 text-xs font-medium text-zinc-950 dark:text-white cursor-pointer"
                >
                  <BrandMark brand={b} size="sm" />
                  <span>{b.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-violet-700 dark:text-violet-400" />
            <span>Profile Settings &amp; Privacy Controls</span>
          </h2>

          <form onSubmit={handleSaveSettings} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Preferred Unit
              </label>
              <select
                value={preferredUnit}
                onChange={(e) => setPreferredUnit(e.target.value as MeasurementUnit)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
              >
                <option value="cm">Centimetres (cm)</option>
                <option value="in">Inches (in)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                Default Fit
              </label>
              <select
                value={preferredFit}
                onChange={(e) => setPreferredFit(e.target.value as FitPreference)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
              >
                <option value="slim">Slim Fit</option>
                <option value="regular">Regular Fit</option>
                <option value="relaxed">Relaxed Fit</option>
                <option value="oversized">Oversized Fit</option>
              </select>
            </div>

            <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="text-xs text-zinc-500">{settingsMsg}</div>
              <button
                type="submit"
                disabled={savingSettings}
                className="px-4 py-2 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium cursor-pointer"
              >
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>

          {/* Privacy Deletion Controls */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md">
              Need to wipe your body data? You can permanently delete all measurement profiles, history, comparisons, and profile data.
            </div>
            {!confirmDeleteAll ? (
              <button
                type="button"
                onClick={() => setConfirmDeleteAll(true)}
                className="px-3.5 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-xs font-medium hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
              >
                Delete My Measurements &amp; Data
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await onDeleteAllData();
                    setConfirmDeleteAll(false);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-medium cursor-pointer"
                >
                  Confirm Permanent Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAll(false)}
                  className="px-3 py-2 text-xs text-zinc-500 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
