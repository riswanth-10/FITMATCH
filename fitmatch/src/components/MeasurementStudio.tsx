import React, { useMemo, useState } from 'react';
import { Camera, Check, Plus, Ruler, Save, Info } from 'lucide-react';
import {
  BodyMeasurements,
  CLOTHING_CATEGORIES,
  ClothingCategory,
  FitPreference,
  Gender,
  MeasurementKey,
  MeasurementProfile,
  MeasurementSource,
  MeasurementUnit,
} from '../types/sizing';
import {
  CATEGORY_REQUIREMENTS,
  cmToInches,
  inchesToCm,
  kgToLbs,
  lbsToKg,
  MEASUREMENT_FIELDS,
  validateMeasurementInput,
} from '../lib/sizingEngine';
import { CameraMeasurePanel } from './CameraMeasurePanel';

interface MeasurementStudioProps {
  activeProfile: MeasurementProfile;
  profiles: MeasurementProfile[];
  isSignedIn: boolean;
  onSelectProfile: (profileId: string) => void;
  onSaveProfile: (params: {
    profileId?: string;
    label: string;
    gender: Gender;
    unit: MeasurementUnit;
    fitPreference: FitPreference;
    source: MeasurementSource;
    measurements: BodyMeasurements;
    isNew?: boolean;
  }) => Promise<void>;
  onOpenSizeFinder: () => void;
}

export const MeasurementStudio: React.FC<MeasurementStudioProps> = ({
  activeProfile,
  profiles,
  isSignedIn,
  onSelectProfile,
  onSaveProfile,
  onOpenSizeFinder,
}) => {
  const [mode, setMode] = useState<'manual' | 'camera'>('manual');
  const [label, setLabel] = useState(activeProfile.label);
  const [gender, setGender] = useState<Gender>(activeProfile.gender);
  const [unit, setUnit] = useState<MeasurementUnit>(activeProfile.unit);
  const [fitPreference, setFitPreference] = useState<FitPreference>(activeProfile.fitPreference);
  const [source, setSource] = useState<MeasurementSource>(activeProfile.source);
  const [measurementsCm, setMeasurementsCm] = useState<BodyMeasurements>(activeProfile.measurements);
  const [focusCategory, setFocusCategory] = useState<ClothingCategory>('T-shirts');
  const [focusedField, setFocusedField] = useState<MeasurementKey>('chestCm');
  const [errors, setErrors] = useState<Partial<Record<MeasurementKey, string>>>({});
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);

  // Sync local editor when user switches saved profile
  React.useEffect(() => {
    setLabel(activeProfile.label);
    setGender(activeProfile.gender);
    setUnit(activeProfile.unit);
    setFitPreference(activeProfile.fitPreference);
    setSource(activeProfile.source);
    setMeasurementsCm(activeProfile.measurements);
    setCreatingNew(false);
    setErrors({});
  }, [activeProfile.id]);

  const activeFieldMeta = useMemo(
    () => MEASUREMENT_FIELDS.find((f) => f.key === focusedField) || MEASUREMENT_FIELDS[2],
    [focusedField]
  );

  const categoryReq = CATEGORY_REQUIREMENTS[focusCategory];

  const getDisplayValue = (key: MeasurementKey): string => {
    const val = measurementsCm[key];
    if (val === undefined || Number.isNaN(val)) return '';
    if (key === 'weightKg') {
      return unit === 'in' ? String(kgToLbs(val)) : String(val);
    }
    return unit === 'in' ? String(cmToInches(val)) : String(val);
  };

  const handleFieldChange = (key: MeasurementKey, rawStr: string) => {
    setSaveMessage(null);
    if (rawStr.trim() === '') {
      const next = { ...measurementsCm };
      delete next[key];
      setMeasurementsCm(next);
      const nextErrors = { ...errors };
      delete nextErrors[key];
      setErrors(nextErrors);
      return;
    }

    const num = Number(rawStr);
    const err = validateMeasurementInput(key, num, unit);
    setErrors((prev) => ({ ...prev, [key]: err || undefined }));

    if (!Number.isNaN(num)) {
      const metricValue =
        key === 'weightKg'
          ? unit === 'in'
            ? lbsToKg(num)
            : num
          : unit === 'in'
            ? inchesToCm(num)
            : num;
      setMeasurementsCm((prev) => ({
        ...prev,
        [key]: Math.round(metricValue * 10) / 10,
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeErrors = Object.values(errors).filter(Boolean);
    if (activeErrors.length > 0) {
      setSaveMessage('Please resolve the highlighted measurement bounds before saving.');
      return;
    }

    setSaving(true);
    setSaveMessage(null);
    try {
      await onSaveProfile({
        profileId: creatingNew ? undefined : activeProfile.id,
        label: label.trim() || 'Primary Fit Profile',
        gender,
        unit,
        fitPreference,
        source,
        measurements: measurementsCm,
        isNew: creatingNew,
      });
      setCreatingNew(false);
      setSaveMessage(
        isSignedIn
          ? 'Saved to your cloud profile and measurement history.'
          : 'Saved in local Demo Mode. Sign in anytime to sync across devices.'
      );
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Unable to save measurements.');
    } finally {
      setSaving(false);
    }
  };

  const startNewProfile = () => {
    setCreatingNew(true);
    setLabel(`Fit Profile ${profiles.length + 1}`);
    setSaveMessage(null);
  };

  return (
    <div className="space-y-8">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
            Body Measurement Studio
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Your Universal Fit Profile
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Only enter measurements needed for your chosen clothing category—all 10 fields are available and convert automatically between cm and inches.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'manual'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>Manual Tape Entry</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('camera')}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'camera'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Camera Estimate</span>
          </button>
        </div>
      </div>

      {/* Saved Profiles Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-500 dark:text-zinc-400 mr-1">Active Profile:</span>
          {profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectProfile(p.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                !creatingNew && p.id === activeProfile.id
                  ? 'border-violet-700 bg-violet-50 dark:bg-violet-950/40 text-violet-800 dark:text-violet-300'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900'
              }`}
            >
              {p.label} ({p.gender === 'women' ? 'Women' : 'Men'})
            </button>
          ))}
          <button
            type="button"
            onClick={startNewProfile}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Profile</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSizeFinder}
          className="text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap cursor-pointer"
        >
          Go to Size Finder &rarr;
        </button>
      </div>

      {mode === 'camera' ? (
        <CameraMeasurePanel
          gender={gender}
          unit={unit}
          currentHeightCm={measurementsCm.heightCm || (gender === 'women' ? 164 : 175)}
          onSwitchToManual={() => setMode('manual')}
          onApplyEstimates={(estimated) => {
            setMeasurementsCm((prev) => ({ ...prev, ...estimated }));
            setSource('camera_estimate');
            setMode('manual');
            setSaveMessage('Camera estimates applied below—review and adjust before saving.');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Measurement Form */}
          <form
            onSubmit={handleSave}
            className="lg:col-span-7 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-6"
          >
            {/* Profile Name, Gender, Unit, Fit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Profile Name
                </label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  maxLength={60}
                  required
                  placeholder="My Everyday Fit"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Sizing Category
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
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {g === 'men' ? 'Men' : 'Women'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Units
                  </label>
                  <div className="flex p-1 bg-zinc-100 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                    {(['cm', 'in'] as MeasurementUnit[]).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnit(u)}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          unit === u
                            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {u === 'cm' ? 'cm / kg' : 'in / lbs'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Category Relevance Helper */}
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Highlight required fields for category:
                </span>
                <select
                  value={focusCategory}
                  onChange={(e) => setFocusCategory(e.target.value as ClothingCategory)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                >
                  {CLOTHING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Primary for {focusCategory}:{' '}
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  {categoryReq.primary
                    .map((k) => {
                      const f = MEASUREMENT_FIELDS.find((m) => m.key === k);
                      return gender === 'women' && f?.womenLabel ? f.womenLabel : f?.label;
                    })
                    .join(', ')}
                </span>{' '}
                · Optional fields help refine fit confidence.
              </p>
            </div>

            {/* 10 Measurement Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MEASUREMENT_FIELDS.map((field) => {
                const isPrimary = categoryReq.primary.includes(field.key);
                const isSecondary = categoryReq.secondary.includes(field.key);
                const displayLabel =
                  gender === 'women' && field.womenLabel ? field.womenLabel : field.label;
                const unitSuffix = field.isWeight ? (unit === 'in' ? 'lbs' : 'kg') : unit;
                const fieldError = errors[field.key];

                return (
                  <div key={field.key}>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor={`measure-${field.key}`}
                        className="text-xs font-medium text-zinc-800 dark:text-zinc-200"
                      >
                        {displayLabel}
                      </label>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {isPrimary
                          ? `Primary (${focusCategory})`
                          : isSecondary
                            ? 'Recommended'
                            : 'Optional'}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        id={`measure-${field.key}`}
                        type="number"
                        step="0.1"
                        value={getDisplayValue(field.key)}
                        onFocus={() => setFocusedField(field.key)}
                        onChange={(e) => {
                          setSource('manual');
                          handleFieldChange(field.key, e.target.value);
                        }}
                        placeholder="—"
                        className={`w-full pr-12 pl-3.5 py-2 text-sm font-mono tabular-nums rounded-lg border bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-600 ${
                          fieldError
                            ? 'border-rose-500'
                            : isPrimary
                              ? 'border-violet-400 dark:border-violet-700'
                              : 'border-zinc-300 dark:border-zinc-700'
                        }`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 font-mono">
                        {unitSuffix}
                      </span>
                    </div>
                    {fieldError && (
                      <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">{fieldError}</p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Fit Preference */}
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Default Fit Preference
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['slim', 'regular', 'relaxed', 'oversized'] as FitPreference[]).map((fit) => (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => setFitPreference(fit)}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium capitalize transition-colors cursor-pointer ${
                      fitPreference === fit
                        ? 'border-violet-700 bg-violet-700 text-white'
                        : 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {fit} Fit
                  </button>
                ))}
              </div>
            </div>

            {saveMessage && (
              <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Check className="w-4 h-4 text-violet-700 dark:text-violet-400 shrink-0" />
                <span>{saveMessage}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Source: {source === 'camera_estimate' ? 'Camera Estimate (Reviewed)' : 'Manual Tape Entry'}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-600 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : creatingNew ? 'Create Measurement Profile' : 'Save Measurement Profile'}</span>
              </button>
            </div>
          </form>

          {/* Visual Guide Sidebar */}
          <aside className="lg:col-span-5 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/70 dark:bg-zinc-900 p-6 space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
                Visual Measurement Guide
              </div>
              <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
                How to Measure:{' '}
                {gender === 'women' && activeFieldMeta.womenLabel
                  ? activeFieldMeta.womenLabel
                  : activeFieldMeta.label}
              </h2>
            </div>

            <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 aspect-[4/3] bg-zinc-200 dark:bg-zinc-800">
              <img
                src={
                  gender === 'women'
                    ? '/src/assets/images/guide_womens_measuring_1795918872371.jpg'
                    : '/src/assets/images/guide_mens_measuring_1795918872033.jpg'
                }
                alt={`Studio measuring tape guide for ${gender}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-950 dark:text-white">
                <Info className="w-4 h-4 text-violet-700 dark:text-violet-400" />
                <span>Tailor Tape Technique</span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {activeFieldMeta.guide}
              </p>
            </div>

            {/* Quick Clickable Anatomical Guide Reference */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Select any body area to view instructions:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MEASUREMENT_FIELDS.map((f) => {
                  const lbl = gender === 'women' && f.womenLabel ? f.womenLabel : f.label;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setFocusedField(f.key)}
                      className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                        focusedField === f.key
                          ? 'border-violet-700 bg-violet-700 text-white'
                          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
