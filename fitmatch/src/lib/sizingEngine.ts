import {
  BodyMeasurements,
  Brand,
  ClothingCategory,
  FitPreference,
  Gender,
  MeasurementAxisCompatibility,
  MeasurementKey,
  MeasurementUnit,
  SizeChart,
  SizeChartRow,
  SizeRecommendation,
} from '../types/sizing';

const CM_PER_INCH = 2.54;
const LBS_PER_KG = 2.20462;

export function cmToInches(cm: number): number {
  return Math.round((cm / CM_PER_INCH) * 10) / 10;
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * CM_PER_INCH * 10) / 10;
}

export function kgToLbs(kg: number): number {
  return Math.round(kg * LBS_PER_KG * 10) / 10;
}

export function lbsToKg(lbs: number): number {
  return Math.round((lbs / LBS_PER_KG) * 10) / 10;
}

export function formatLength(cm: number | undefined, unit: MeasurementUnit): string {
  if (cm === undefined || Number.isNaN(cm)) return '—';
  return unit === 'in' ? `${cmToInches(cm)} in` : `${Math.round(cm * 10) / 10} cm`;
}

export interface MeasurementFieldMeta {
  key: MeasurementKey;
  label: string;
  womenLabel?: string;
  guide: string;
  minCm: number;
  maxCm: number;
  isWeight?: boolean;
}

export const MEASUREMENT_FIELDS: MeasurementFieldMeta[] = [
  {
    key: 'heightCm',
    label: 'Height',
    guide: 'Stand barefoot with heels together against a flat wall and measure straight from floor to crown.',
    minCm: 120,
    maxCm: 230,
  },
  {
    key: 'weightKg',
    label: 'Weight (Optional)',
    guide: 'Optional reference weight for fit nuance; size matching always prioritizes tape dimensions.',
    minCm: 30,
    maxCm: 220,
    isWeight: true,
  },
  {
    key: 'chestCm',
    label: 'Chest',
    womenLabel: 'Bust',
    guide: 'Wrap the tape horizontally under your arms around the fullest part of your chest/bust while breathing normally.',
    minCm: 65,
    maxCm: 165,
  },
  {
    key: 'waistCm',
    label: 'Waist',
    guide: 'Measure around your natural waistline—just above the navel and below the ribcage—without pulling tight.',
    minCm: 50,
    maxCm: 155,
  },
  {
    key: 'hipCm',
    label: 'Hip',
    guide: 'Stand with feet together and wrap the tape horizontally around the widest point of your hips and seat.',
    minCm: 65,
    maxCm: 170,
  },
  {
    key: 'shoulderCm',
    label: 'Shoulder Width',
    guide: 'Measure across your upper back from the outer bony tip of one shoulder to the other.',
    minCm: 30,
    maxCm: 68,
  },
  {
    key: 'neckCm',
    label: 'Neck',
    guide: 'Wrap the tape gently around the base of your neck where a shirt collar rests, leaving one finger of slack.',
    minCm: 28,
    maxCm: 56,
  },
  {
    key: 'sleeveCm',
    label: 'Sleeve Length',
    guide: 'With your arm slightly bent at your side, measure from the shoulder seam point down to your wrist bone.',
    minCm: 45,
    maxCm: 92,
  },
  {
    key: 'inseamCm',
    label: 'Inseam',
    guide: 'Measure along the inside of your leg from the top crotch seam straight down to your ankle bone.',
    minCm: 55,
    maxCm: 105,
  },
  {
    key: 'thighCm',
    label: 'Thigh',
    guide: 'Wrap the tape horizontally around the fullest upper part of your thigh while standing relaxed.',
    minCm: 35,
    maxCm: 95,
  },
];

export interface CategoryAxisRequirement {
  primary: MeasurementKey[];
  secondary: MeasurementKey[];
}

export const CATEGORY_REQUIREMENTS: Record<ClothingCategory, CategoryAxisRequirement> = {
  'T-shirts': { primary: ['chestCm'], secondary: ['shoulderCm', 'waistCm', 'sleeveCm'] },
  Shirts: { primary: ['chestCm'], secondary: ['neckCm', 'shoulderCm', 'waistCm', 'sleeveCm'] },
  Jeans: { primary: ['waistCm'], secondary: ['hipCm', 'inseamCm', 'thighCm'] },
  Trousers: { primary: ['waistCm'], secondary: ['hipCm', 'inseamCm', 'thighCm'] },
  Jackets: { primary: ['chestCm'], secondary: ['shoulderCm', 'sleeveCm', 'waistCm'] },
  Hoodies: { primary: ['chestCm'], secondary: ['shoulderCm', 'waistCm', 'sleeveCm'] },
  Dresses: { primary: ['chestCm', 'waistCm'], secondary: ['hipCm', 'shoulderCm'] },
  Skirts: { primary: ['waistCm'], secondary: ['hipCm'] },
  Shorts: { primary: ['waistCm'], secondary: ['hipCm', 'thighCm'] },
  Innerwear: { primary: ['chestCm', 'waistCm'], secondary: ['hipCm'] },
};

const FIT_OFFSET_CM: Record<FitPreference, number> = {
  slim: -2.0,
  regular: 0,
  relaxed: 3.5,
  oversized: 6.5,
};

interface AxisRange {
  key: MeasurementKey;
  label: string;
  min?: number;
  max?: number;
  weight: number;
}

function getRowAxisRanges(row: SizeChartRow, gender: Gender): AxisRange[] {
  return [
    { key: 'chestCm', label: gender === 'women' ? 'Bust' : 'Chest', min: row.chestMin, max: row.chestMax, weight: 3.0 },
    { key: 'waistCm', label: 'Waist', min: row.waistMin, max: row.waistMax, weight: 2.6 },
    { key: 'hipCm', label: 'Hip', min: row.hipMin, max: row.hipMax, weight: 2.0 },
    { key: 'shoulderCm', label: 'Shoulder', min: row.shoulderMin, max: row.shoulderMax, weight: 1.4 },
    { key: 'neckCm', label: 'Neck', min: row.neckMin, max: row.neckMax, weight: 1.5 },
    { key: 'sleeveCm', label: 'Sleeve', min: row.sleeveMin, max: row.sleeveMax, weight: 1.1 },
    { key: 'inseamCm', label: 'Inseam', min: row.inseamMin, max: row.inseamMax, weight: 1.2 },
    { key: 'thighCm', label: 'Thigh', min: row.thighMin, max: row.thighMax, weight: 1.2 },
  ];
}

export function findMatchingChart(
  charts: SizeChart[],
  brandId: string,
  category: ClothingCategory,
  gender: Gender,
  preferredChartId?: string
): SizeChart | undefined {
  if (preferredChartId) {
    const exact = charts.find(
      (c) => c.id === preferredChartId && c.brandId === brandId && c.category === category
    );
    if (exact) return exact;
  }
  const exactGender = charts.find(
    (c) => c.brandId === brandId && c.category === category && c.gender === gender && c.verified
  );
  if (exactGender) return exactGender;
  const unisex = charts.find(
    (c) => c.brandId === brandId && c.category === category && c.gender === 'unisex' && c.verified
  );
  if (unisex) return unisex;
  return charts.find(
    (c) => c.brandId === brandId && c.category === category && (c.gender === gender || c.gender === 'unisex')
  );
}

export function getChartsForBrandCategory(
  charts: SizeChart[],
  brandId: string,
  category: ClothingCategory,
  gender: Gender
): SizeChart[] {
  return charts.filter(
    (c) =>
      c.brandId === brandId &&
      c.category === category &&
      (c.gender === gender || c.gender === 'unisex')
  );
}

export function calculateSizeRecommendation(params: {
  brand: Brand;
  charts: SizeChart[];
  category: ClothingCategory;
  gender: Gender;
  measurements: BodyMeasurements;
  fitPreference: FitPreference;
  preferredChartId?: string;
}): SizeRecommendation {
  const { brand, charts, category, gender, measurements, fitPreference, preferredChartId } = params;

  const chart = findMatchingChart(charts, brand.id, category, gender, preferredChartId);

  if (!chart || chart.rows.length === 0) {
    return {
      status: 'missing_chart',
      brandId: brand.id,
      brandName: brand.name,
      category,
      gender,
      fitPreference,
      compatibilityBreakdown: [],
      explanation: `Size chart not yet available for ${brand.name} (${gender === 'women' ? "Women's" : "Men's"} ${category}). FITMATCH never invents unverified sizing.`,
    };
  }

  const req = CATEGORY_REQUIREMENTS[category];
  // Innerwear uses chest for women or waist for men if one is missing, otherwise check primary axes that exist in chart
  const chartHasChest = chart.rows.some((r) => r.chestMin !== undefined);
  const chartHasWaist = chart.rows.some((r) => r.waistMin !== undefined);

  const requiredPrimary = req.primary.filter((key) => {
    if (category === 'Innerwear') {
      if (key === 'chestCm' && !chartHasChest) return false;
      if (key === 'waistCm' && !chartHasWaist) return false;
    }
    if (key === 'chestCm') return chartHasChest;
    if (key === 'waistCm') return chartHasWaist;
    return true;
  });

  const effectivePrimary = requiredPrimary.length > 0 ? requiredPrimary : req.primary.slice(0, 1);
  const missing = effectivePrimary.filter((k) => {
    const val = measurements[k];
    return val === undefined || Number.isNaN(val) || val <= 0;
  });

  if (missing.length > 0) {
    return {
      status: 'insufficient_measurements',
      brandId: brand.id,
      brandName: brand.name,
      category,
      gender,
      fitPreference,
      productLine: chart.productLine,
      missingMeasurements: missing,
      compatibilityBreakdown: [],
      explanation: `Enter your ${missing.map((m) => m.replace('Cm', '')).join(' and ')} measurement to calculate your ${brand.name} ${category} size.`,
      verificationMeta: {
        sourceUrl: chart.sourceUrl,
        verificationDate: chart.verificationDate,
        verified: chart.verified,
      },
    };
  }

  const unitFactor = chart.unit === 'in' ? CM_PER_INCH : 1;
  const fitShiftCm = FIT_OFFSET_CM[fitPreference];

  const scoredRows = chart.rows.map((row, index) => {
    const axes = getRowAxisRanges(row, gender);
    let weightedPenalty = 0;
    let totalWeight = 0;
    const breakdown: MeasurementAxisCompatibility[] = [];

    for (const axis of axes) {
      const rawUserVal = measurements[axis.key];
      if (rawUserVal === undefined || axis.min === undefined || axis.max === undefined) continue;

      const minCm = Math.round(axis.min * unitFactor * 10) / 10;
      const maxCm = Math.round(axis.max * unitFactor * 10) / 10;
      const span = Math.max(2, maxCm - minCm);
      const midCm = (minCm + maxCm) / 2;

      // Apply category-relevant weight emphasis
      const isPrimary = effectivePrimary.includes(axis.key);
      const isSecondary = req.secondary.includes(axis.key);
      const axisWeight = isPrimary ? axis.weight * 1.5 : isSecondary ? axis.weight : axis.weight * 0.5;

      // Effective target value shifts based on fit preference for circumference axes
      const isCircumference = axis.key === 'chestCm' || axis.key === 'waistCm' || axis.key === 'hipCm';
      const targetVal = rawUserVal + (isCircumference ? fitShiftCm : 0);

      let penalty = 0;
      let status: MeasurementAxisCompatibility['status'] = 'Ideal';
      let deltaCm = 0;

      if (targetVal < minCm) {
        deltaCm = Math.round((targetVal - minCm) * 10) / 10;
        penalty = Math.pow((minCm - targetVal) / (span * 0.6), 2) * 1.8;
        status = minCm - targetVal <= 2.5 ? 'Roomy' : 'Out of Range';
      } else if (targetVal > maxCm) {
        deltaCm = Math.round((targetVal - maxCm) * 10) / 10;
        // Tightness penalty is slightly heavier than looseness for comfort
        penalty = Math.pow((targetVal - maxCm) / (span * 0.5), 2) * 2.4;
        status = targetVal - maxCm <= 2.2 ? 'Snug' : 'Out of Range';
      } else {
        deltaCm = Math.round((rawUserVal - midCm) * 10) / 10;
        const distFromMid = Math.abs(targetVal - midCm) / (span / 2);
        penalty = Math.pow(distFromMid, 2) * 0.35;
        if (rawUserVal > maxCm - span * 0.15) {
          status = 'Snug';
        } else if (rawUserVal < minCm + span * 0.15) {
          status = 'Roomy';
        } else {
          status = 'Ideal';
        }
      }

      weightedPenalty += penalty * axisWeight;
      totalWeight += axisWeight;

      breakdown.push({
        key: axis.key,
        label: axis.label,
        userValueCm: Math.round(rawUserVal * 10) / 10,
        chartMinCm: minCm,
        chartMaxCm: maxCm,
        status,
        deltaCm,
        weight: axisWeight,
      });
    }

    const avgPenalty = totalWeight > 0 ? weightedPenalty / totalWeight : 999;
    return {
      row,
      index,
      avgPenalty,
      breakdown,
    };
  });

  scoredRows.sort((a, b) => a.avgPenalty - b.avgPenalty);
  const best = scoredRows[0];
  const second = scoredRows[1];

  // Convert avgPenalty into a bounded realistic fit confidence (55% - 99%)
  const confidence = Math.max(55, Math.min(99, Math.round(99 - best.avgPenalty * 14)));

  let closestAlternative: SizeRecommendation['closestAlternative'];
  if (second) {
    const isUp = second.index > best.index;
    closestAlternative = {
      size: second.row.sizeLabel,
      direction: isUp ? 'Size Up (Roomy)' : 'Size Down (Snug)',
      reason: isUp
        ? `Choose ${second.row.sizeLabel} if you prefer extra ease across the primary frame.`
        : `Choose ${second.row.sizeLabel} if you prefer a closer, tailored silhouette.`,
    };
  }

  // Generate crisp explanation
  const primaryMatch = best.breakdown[0];
  const secondaryMatch = best.breakdown[1];
  const fitLabel = fitPreference.charAt(0).toUpperCase() + fitPreference.slice(1);
  let explanation = `Recommended ${best.row.sizeLabel} in ${brand.name} ${chart.productLine} for a ${fitLabel} Fit.`;
  if (primaryMatch) {
    explanation += ` Your ${primaryMatch.userValueCm} cm ${primaryMatch.label.toLowerCase()} aligns with the ${best.row.sizeLabel} band (${primaryMatch.chartMinCm}–${primaryMatch.chartMaxCm} cm, ${primaryMatch.status.toLowerCase()}).`;
  }
  if (secondaryMatch) {
    explanation += ` Secondary ${secondaryMatch.label.toLowerCase()} (${secondaryMatch.userValueCm} cm vs ${secondaryMatch.chartMinCm}–${secondaryMatch.chartMaxCm} cm) is ${secondaryMatch.status.toLowerCase()}.`;
  }

  return {
    status: 'recommended',
    brandId: brand.id,
    brandName: brand.name,
    category,
    gender,
    fitPreference,
    productLine: chart.productLine,
    recommendedSize: best.row.sizeLabel,
    globalEquivalents: best.row.globalEquivalents,
    fitConfidence: confidence,
    closestAlternative,
    compatibilityBreakdown: best.breakdown,
    explanation,
    verificationMeta: {
      sourceUrl: chart.sourceUrl,
      verificationDate: chart.verificationDate,
      verified: chart.verified,
    },
  };
}

export function validateMeasurementInput(
  key: MeasurementKey,
  valueInCurrentUnit: number,
  unit: MeasurementUnit
): string | null {
  if (Number.isNaN(valueInCurrentUnit)) return 'Enter a valid number.';
  const meta = MEASUREMENT_FIELDS.find((f) => f.key === key);
  if (!meta) return null;
  if (meta.isWeight) {
    const kg = unit === 'in' ? lbsToKg(valueInCurrentUnit) : valueInCurrentUnit;
    if (kg < meta.minCm || kg > meta.maxCm) {
      return unit === 'in'
        ? `Weight should be between ${Math.round(kgToLbs(meta.minCm))} and ${Math.round(kgToLbs(meta.maxCm))} lbs.`
        : `Weight should be between ${meta.minCm} and ${meta.maxCm} kg.`;
    }
    return null;
  }
  const cm = unit === 'in' ? inchesToCm(valueInCurrentUnit) : valueInCurrentUnit;
  if (cm < meta.minCm || cm > meta.maxCm) {
    return unit === 'in'
      ? `${meta.label} should be between ${cmToInches(meta.minCm)} and ${cmToInches(meta.maxCm)} in.`
      : `${meta.label} should be between ${meta.minCm} and ${meta.maxCm} cm.`;
  }
  return null;
}
