export type Gender = 'men' | 'women';
export type MeasurementUnit = 'cm' | 'in';
export type FitPreference = 'slim' | 'regular' | 'relaxed' | 'oversized';
export type SizingRegion = 'IN' | 'US' | 'UK' | 'EU';
export type Market = 'India' | 'International';
export type MeasurementSource = 'manual' | 'camera_estimate';

export type ClothingCategory =
  | 'T-shirts'
  | 'Shirts'
  | 'Jeans'
  | 'Trousers'
  | 'Jackets'
  | 'Hoodies'
  | 'Dresses'
  | 'Skirts'
  | 'Shorts'
  | 'Innerwear';

export const CLOTHING_CATEGORIES: ClothingCategory[] = [
  'T-shirts',
  'Shirts',
  'Jeans',
  'Trousers',
  'Jackets',
  'Hoodies',
  'Dresses',
  'Skirts',
  'Shorts',
  'Innerwear',
];

export type MeasurementKey =
  | 'heightCm'
  | 'weightKg'
  | 'chestCm'
  | 'waistCm'
  | 'hipCm'
  | 'shoulderCm'
  | 'neckCm'
  | 'sleeveCm'
  | 'inseamCm'
  | 'thighCm';

export interface BodyMeasurements {
  heightCm?: number;
  weightKg?: number;
  chestCm?: number;
  waistCm?: number;
  hipCm?: number;
  shoulderCm?: number;
  neckCm?: number;
  sleeveCm?: number;
  inseamCm?: number;
  thighCm?: number;
}

export interface MeasurementProfile {
  id: string;
  userId: string;
  label: string;
  gender: Gender;
  unit: MeasurementUnit;
  fitPreference: FitPreference;
  source: MeasurementSource;
  measurements: BodyMeasurements;
  createdAt?: string;
  updatedAt?: string;
}

export interface MeasurementHistoryEntry {
  id: string;
  userId: string;
  profileId: string;
  profileLabel: string;
  gender: Gender;
  source: MeasurementSource;
  measurements: BodyMeasurements;
  createdAt: string;
}

export interface GlobalSizeEquivalents {
  IN: string;
  US: string;
  UK: string;
  EU: string;
}

export interface SizeChartRow {
  sizeLabel: string;
  globalEquivalents: GlobalSizeEquivalents;
  chestMin?: number;
  chestMax?: number;
  waistMin?: number;
  waistMax?: number;
  hipMin?: number;
  hipMax?: number;
  shoulderMin?: number;
  shoulderMax?: number;
  neckMin?: number;
  neckMax?: number;
  sleeveMin?: number;
  sleeveMax?: number;
  inseamMin?: number;
  inseamMax?: number;
  thighMin?: number;
  thighMax?: number;
  heightMin?: number;
  heightMax?: number;
}

export interface SizeChart {
  id: string;
  brandId: string;
  brandName: string;
  category: ClothingCategory;
  gender: Gender | 'unisex';
  productLine: string;
  unit: MeasurementUnit;
  sourceUrl: string;
  verificationDate: string;
  verified: boolean;
  rows: SizeChartRow[];
  isCustom?: boolean;
}

export interface Brand {
  id: string;
  name: string;
  country: string;
  market: Market;
  sizingRegion: SizingRegion;
  websiteUrl: string;
  logoUrl?: string;
  accentHex: string;
  monogram: string;
  categories: ClothingCategory[];
  verified: boolean;
  verificationDate: string;
  sourceUrl: string;
  isCustom?: boolean;
}

export interface MeasurementAxisCompatibility {
  key: MeasurementKey;
  label: string;
  userValueCm: number;
  chartMinCm: number;
  chartMaxCm: number;
  status: 'Ideal' | 'Snug' | 'Roomy' | 'Out of Range';
  deltaCm: number;
  weight: number;
}

export interface SizeRecommendation {
  status: 'recommended' | 'missing_chart' | 'insufficient_measurements';
  brandId: string;
  brandName: string;
  category: ClothingCategory;
  gender: Gender;
  fitPreference: FitPreference;
  productLine?: string;
  recommendedSize?: string;
  globalEquivalents?: GlobalSizeEquivalents;
  fitConfidence?: number;
  closestAlternative?: {
    size: string;
    direction: 'Size Down (Snug)' | 'Size Up (Roomy)';
    reason: string;
  };
  compatibilityBreakdown: MeasurementAxisCompatibility[];
  missingMeasurements?: MeasurementKey[];
  explanation: string;
  verificationMeta?: {
    sourceUrl: string;
    verificationDate: string;
    verified: boolean;
  };
}

export interface SavedComparison {
  id: string;
  userId: string;
  title: string;
  profileId: string;
  category: ClothingCategory;
  gender: Gender;
  fitPreference: FitPreference;
  brandIds: string[];
  resultsSummary?: {
    brandId: string;
    brandName: string;
    recommendedSize: string;
    fitConfidence: number;
  }[];
  createdAt: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email?: string;
  preferredUnit: MeasurementUnit;
  preferredFit: FitPreference;
  activeProfileId?: string;
  recentlyViewedBrands?: string[];
  createdAt?: string;
  updatedAt?: string;
}
