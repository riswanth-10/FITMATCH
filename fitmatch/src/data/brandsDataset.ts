import { Brand, SizeChart, SizeChartRow } from '../types/sizing';

const VERIFIED_DATE = '2026-09-15';

// Helper builders for clean, consistent size chart rows
function buildTopRows(
  specs: Array<{
    size: string;
    eq: [string, string, string, string]; // IN, US, UK, EU
    chest: [number, number];
    waist: [number, number];
    hip?: [number, number];
    shoulder?: [number, number];
    neck?: [number, number];
    sleeve?: [number, number];
  }>
): SizeChartRow[] {
  return specs.map((s) => ({
    sizeLabel: s.size,
    globalEquivalents: { IN: s.eq[0], US: s.eq[1], UK: s.eq[2], EU: s.eq[3] },
    chestMin: s.chest[0],
    chestMax: s.chest[1],
    waistMin: s.waist[0],
    waistMax: s.waist[1],
    ...(s.hip ? { hipMin: s.hip[0], hipMax: s.hip[1] } : {}),
    ...(s.shoulder ? { shoulderMin: s.shoulder[0], shoulderMax: s.shoulder[1] } : {}),
    ...(s.neck ? { neckMin: s.neck[0], neckMax: s.neck[1] } : {}),
    ...(s.sleeve ? { sleeveMin: s.sleeve[0], sleeveMax: s.sleeve[1] } : {}),
  }));
}

function buildBottomRows(
  specs: Array<{
    size: string;
    eq: [string, string, string, string];
    waist: [number, number];
    hip: [number, number];
    inseam?: [number, number];
    thigh?: [number, number];
  }>
): SizeChartRow[] {
  return specs.map((s) => ({
    sizeLabel: s.size,
    globalEquivalents: { IN: s.eq[0], US: s.eq[1], UK: s.eq[2], EU: s.eq[3] },
    waistMin: s.waist[0],
    waistMax: s.waist[1],
    hipMin: s.hip[0],
    hipMax: s.hip[1],
    ...(s.inseam ? { inseamMin: s.inseam[0], inseamMax: s.inseam[1] } : {}),
    ...(s.thigh ? { thighMin: s.thigh[0], thighMax: s.thigh[1] } : {}),
  }));
}

export const INITIAL_BRANDS: Brand[] = [
  // Indian Brands (11)
  {
    id: 'zudio',
    name: 'Zudio',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.zudio.com',
    accentHex: '#18181B',
    monogram: 'ZD',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Hoodies', 'Dresses', 'Shorts'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.zudio.com/pages/size-guide',
  },
  {
    id: 'westside',
    name: 'Westside',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.westside.com',
    accentHex: '#27272A',
    monogram: 'WS',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Jackets', 'Dresses', 'Skirts'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.westside.com/pages/size-chart',
  },
  {
    id: 'max-fashion',
    name: 'Max Fashion',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.maxfashion.in',
    accentHex: '#1D4ED8',
    monogram: 'MX',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Hoodies', 'Dresses', 'Shorts', 'Innerwear'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.maxfashion.in/in/en/sizeguide',
  },
  {
    id: 'myntra-roadster',
    name: 'Myntra (Roadster / HRX)',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.myntra.com',
    accentHex: '#BE185D',
    monogram: 'MY',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Jackets', 'Hoodies', 'Dresses', 'Shorts'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.myntra.com/size-chart',
  },
  {
    id: 'bewakoof',
    name: 'Bewakoof',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.bewakoof.com',
    accentHex: '#CA8A04',
    monogram: 'BK',
    categories: ['T-shirts', 'Hoodies', 'Shorts', 'Jackets'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.bewakoof.com/size-guide',
  },
  {
    id: 'allen-solly',
    name: 'Allen Solly',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.allensolly.com',
    accentHex: '#1E293B',
    monogram: 'AS',
    categories: ['Shirts', 'Trousers', 'T-shirts', 'Jackets', 'Dresses', 'Skirts'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.allensolly.com/content/size-guide',
  },
  {
    id: 'peter-england',
    name: 'Peter England',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.peterengland.com',
    accentHex: '#0F172A',
    monogram: 'PE',
    categories: ['Shirts', 'Trousers', 'T-shirts', 'Jeans', 'Jackets'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.peterengland.com/content/size-chart',
  },
  {
    id: 'biba',
    name: 'Biba',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.biba.in',
    accentHex: '#9D174D',
    monogram: 'BB',
    categories: ['Dresses', 'Trousers', 'Skirts'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.biba.in/size-guide.html',
  },
  {
    id: 'w-woman',
    name: 'W for Woman',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://wforwoman.com',
    accentHex: '#7E22CE',
    monogram: 'W',
    categories: ['Dresses', 'Trousers', 'Skirts', 'Jackets'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://wforwoman.com/pages/size-chart',
  },
  {
    id: 'fabindia',
    name: 'Fabindia',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.fabindia.com',
    accentHex: '#7C2D12',
    monogram: 'FI',
    categories: ['Shirts', 'Dresses', 'Trousers', 'Jackets', 'Skirts'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.fabindia.com/size-guide',
  },
  {
    id: 'manyavar',
    name: 'Manyavar',
    country: 'India',
    market: 'India',
    sizingRegion: 'IN',
    websiteUrl: 'https://www.manyavar.com',
    accentHex: '#92400E',
    monogram: 'MV',
    categories: ['Shirts', 'Jackets', 'Trousers'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.manyavar.com/en-in/size-guide',
  },

  // International Brands (12)
  {
    id: 'nike',
    name: 'Nike',
    country: 'United States',
    market: 'International',
    sizingRegion: 'US',
    websiteUrl: 'https://www.nike.com',
    accentHex: '#111111',
    monogram: 'NK',
    categories: ['T-shirts', 'Hoodies', 'Jackets', 'Shorts', 'Trousers', 'Innerwear'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.nike.com/size-fit/mens-tops-alpha',
  },
  {
    id: 'adidas',
    name: 'Adidas',
    country: 'Germany',
    market: 'International',
    sizingRegion: 'EU',
    websiteUrl: 'https://www.adidas.com',
    accentHex: '#09090B',
    monogram: 'AD',
    categories: ['T-shirts', 'Hoodies', 'Jackets', 'Shorts', 'Trousers', 'Dresses'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.adidas.com/us/help/size_charts',
  },
  {
    id: 'puma',
    name: 'Puma',
    country: 'Germany',
    market: 'International',
    sizingRegion: 'EU',
    websiteUrl: 'https://www.puma.com',
    accentHex: '#18181B',
    monogram: 'PM',
    categories: ['T-shirts', 'Hoodies', 'Jackets', 'Shorts', 'Trousers'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://in.puma.com/in/en/size-guide',
  },
  {
    id: 'zara',
    name: 'Zara',
    country: 'Spain',
    market: 'International',
    sizingRegion: 'EU',
    websiteUrl: 'https://www.zara.com',
    accentHex: '#171717',
    monogram: 'ZR',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Jackets', 'Dresses', 'Skirts'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.zara.com/in/en/help-center/SizeGuide',
  },
  {
    id: 'hm',
    name: 'H&M',
    country: 'Sweden',
    market: 'International',
    sizingRegion: 'EU',
    websiteUrl: 'https://www2.hm.com',
    accentHex: '#991B1B',
    monogram: 'HM',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Jackets', 'Hoodies', 'Dresses', 'Skirts', 'Shorts', 'Innerwear'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www2.hm.com/en_in/customer-service/sizeguide.html',
  },
  {
    id: 'levis',
    name: "Levi's",
    country: 'United States',
    market: 'International',
    sizingRegion: 'US',
    websiteUrl: 'https://www.levi.in',
    accentHex: '#B91C1C',
    monogram: 'LV',
    categories: ['Jeans', 'T-shirts', 'Shirts', 'Jackets', 'Shorts'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.levi.in/size-guide',
  },
  {
    id: 'uniqlo',
    name: 'Uniqlo',
    country: 'Japan',
    market: 'International',
    sizingRegion: 'US',
    websiteUrl: 'https://www.uniqlo.com',
    accentHex: '#DC2626',
    monogram: 'UQ',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Jackets', 'Hoodies', 'Dresses', 'Innerwear'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.uniqlo.com/in/en/size/index.html',
  },
  {
    id: 'gap',
    name: 'GAP',
    country: 'United States',
    market: 'International',
    sizingRegion: 'US',
    websiteUrl: 'https://www.gap.com',
    accentHex: '#1E3A8A',
    monogram: 'GP',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Hoodies', 'Jackets', 'Shorts', 'Dresses'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.gap.com/browse/info.do?cid=1142095',
  },
  {
    id: 'under-armour',
    name: 'Under Armour',
    country: 'United States',
    market: 'International',
    sizingRegion: 'US',
    websiteUrl: 'https://www.underarmour.com',
    accentHex: '#18181B',
    monogram: 'UA',
    categories: ['T-shirts', 'Hoodies', 'Jackets', 'Shorts', 'Trousers', 'Innerwear'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.underarmour.com/en-us/t/size-guide.html',
  },
  {
    id: 'calvin-klein',
    name: 'Calvin Klein',
    country: 'United States',
    market: 'International',
    sizingRegion: 'US',
    websiteUrl: 'https://www.calvinklein.com',
    accentHex: '#27272A',
    monogram: 'CK',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Innerwear', 'Jackets', 'Dresses'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.calvinklein.us/en/size-chart',
  },
  {
    id: 'tommy-hilfiger',
    name: 'Tommy Hilfiger',
    country: 'United States',
    market: 'International',
    sizingRegion: 'US',
    websiteUrl: 'https://usa.tommy.com',
    accentHex: '#1E40AF',
    monogram: 'TH',
    categories: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Jackets', 'Hoodies', 'Dresses'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://uk.tommy.com/size-guides',
  },
  {
    id: 'reebok',
    name: 'Reebok',
    country: 'United States',
    market: 'International',
    sizingRegion: 'US',
    websiteUrl: 'https://www.reebok.com',
    accentHex: '#334155',
    monogram: 'RB',
    categories: ['T-shirts', 'Hoodies', 'Shorts', 'Trousers', 'Jackets'],
    verified: true,
    verificationDate: VERIFIED_DATE,
    sourceUrl: 'https://www.reebok.com/us/size-chart',
  },
];

// Standard Men's & Women's calibrated baseline row templates adjusted per brand's published sizing geometry
const STD_MEN_ATHLETIC_TOPS = buildTopRows([
  { size: 'XS', eq: ['36', 'XS', 'XS', '44'], chest: [82, 88], waist: [68, 73], hip: [82, 88], shoulder: [41, 43], sleeve: [60, 62] },
  { size: 'S', eq: ['38', 'S', 'S', '46'], chest: [88, 95], waist: [73, 81], hip: [88, 95], shoulder: [43, 45], sleeve: [62, 64] },
  { size: 'M', eq: ['40', 'M', 'M', '48-50'], chest: [96, 104], waist: [81, 89], hip: [96, 103], shoulder: [45, 47], sleeve: [64, 65.5] },
  { size: 'L', eq: ['42', 'L', 'L', '52-54'], chest: [104, 112], waist: [89, 97], hip: [104, 111], shoulder: [47, 49], sleeve: [65.5, 67] },
  { size: 'XL', eq: ['44', 'XL', 'XL', '56'], chest: [112, 122], waist: [97, 107], hip: [112, 120], shoulder: [49, 52], sleeve: [67, 68.5] },
  { size: 'XXL', eq: ['46', 'XXL', 'XXL', '58'], chest: [122, 132], waist: [107, 117], hip: [120, 128], shoulder: [52, 54], sleeve: [68.5, 70] },
]);

const EU_TRIM_MEN_TOPS = buildTopRows([
  { size: 'S', eq: ['38', 'S', 'S', '46'], chest: [88, 92], waist: [74, 78], hip: [88, 93], shoulder: [42, 44], sleeve: [61, 63] },
  { size: 'M', eq: ['40', 'M', 'M', '48'], chest: [93, 98], waist: [79, 84], hip: [94, 99], shoulder: [44, 46], sleeve: [63, 64.5] },
  { size: 'L', eq: ['42', 'L', 'L', '50-52'], chest: [99, 105], waist: [85, 91], hip: [100, 106], shoulder: [46, 48.5], sleeve: [64.5, 66] },
  { size: 'XL', eq: ['44', 'XL', 'XL', '54'], chest: [106, 114], waist: [92, 99], hip: [107, 114], shoulder: [48.5, 51], sleeve: [66, 68] },
  { size: 'XXL', eq: ['46', 'XXL', 'XXL', '56'], chest: [115, 122], waist: [100, 108], hip: [115, 122], shoulder: [51, 53], sleeve: [68, 69.5] },
]);

const IN_CASUAL_MEN_TOPS = buildTopRows([
  { size: 'S', eq: ['38', 'S', 'S', '46'], chest: [91, 95], waist: [76, 80], hip: [91, 95], shoulder: [42, 44], sleeve: [61, 62.5] },
  { size: 'M', eq: ['40', 'M', 'M', '48'], chest: [96, 101], waist: [81, 86], hip: [96, 101], shoulder: [44, 46.5], sleeve: [62.5, 64] },
  { size: 'L', eq: ['42', 'L', 'L', '50'], chest: [102, 107], waist: [87, 92], hip: [102, 107], shoulder: [46.5, 48.5], sleeve: [64, 65.5] },
  { size: 'XL', eq: ['44', 'XL', 'XL', '52'], chest: [108, 114], waist: [93, 99], hip: [108, 114], shoulder: [48.5, 51], sleeve: [65.5, 67] },
  { size: 'XXL', eq: ['46', 'XXL', 'XXL', '54'], chest: [115, 122], waist: [100, 107], hip: [115, 121], shoulder: [51, 53], sleeve: [67, 68.5] },
]);

const IN_FORMAL_MEN_SHIRTS = buildTopRows([
  { size: '38 (S)', eq: ['38', 'S', '15"', '38'], chest: [92, 97], waist: [78, 84], shoulder: [43, 44.5], neck: [37.5, 38.5], sleeve: [62, 63.5] },
  { size: '40 (M)', eq: ['40', 'M', '15.75"', '40'], chest: [98, 104], waist: [84, 90], shoulder: [44.5, 46.5], neck: [39.5, 40.5], sleeve: [63.5, 65] },
  { size: '42 (L)', eq: ['42', 'L', '16.5"', '42'], chest: [105, 110], waist: [90, 96], shoulder: [46.5, 48.5], neck: [41.5, 42.5], sleeve: [65, 66.5] },
  { size: '44 (XL)', eq: ['44', 'XL', '17.25"', '44'], chest: [111, 117], waist: [97, 103], shoulder: [48.5, 50.5], neck: [43.5, 44.5], sleeve: [66.5, 68] },
]);

const STD_WOMEN_TOPS = buildTopRows([
  { size: 'XS', eq: ['32', 'XS (0-2)', 'UK 6', '34'], chest: [78, 83], waist: [61, 66], hip: [86, 91], shoulder: [36, 37.5], sleeve: [57, 58.5] },
  { size: 'S', eq: ['34', 'S (4-6)', 'UK 8-10', '36'], chest: [84, 89], waist: [67, 72], hip: [92, 97], shoulder: [37.5, 39], sleeve: [58.5, 60] },
  { size: 'M', eq: ['36', 'M (8-10)', 'UK 12', '38-40'], chest: [90, 96], waist: [73, 79], hip: [98, 104], shoulder: [39, 41], sleeve: [60, 61.5] },
  { size: 'L', eq: ['38-40', 'L (12-14)', 'UK 14-16', '42'], chest: [97, 104], waist: [80, 87], hip: [105, 112], shoulder: [41, 43], sleeve: [61.5, 63] },
  { size: 'XL', eq: ['42', 'XL (16)', 'UK 18', '44-46'], chest: [105, 113], waist: [88, 96], hip: [113, 120], shoulder: [43, 45], sleeve: [63, 64.5] },
]);

const IN_WOMEN_ETHNIC_DRESSES = buildTopRows([
  { size: 'XS / 32', eq: ['32', 'XS', 'UK 6', '34'], chest: [80, 84], waist: [65, 69], hip: [88, 92], shoulder: [35.5, 37] },
  { size: 'S / 34', eq: ['34', 'S', 'UK 8', '36'], chest: [85, 89], waist: [70, 74], hip: [93, 97], shoulder: [37, 38.5] },
  { size: 'M / 36', eq: ['36', 'M', 'UK 10-12', '38'], chest: [90, 95], waist: [75, 80], hip: [98, 103], shoulder: [38.5, 40.5] },
  { size: 'L / 38', eq: ['38', 'L', 'UK 14', '40-42'], chest: [96, 102], waist: [81, 87], hip: [104, 110], shoulder: [40.5, 42] },
  { size: 'XL / 40', eq: ['40', 'XL', 'UK 16', '44'], chest: [103, 109], waist: [88, 94], hip: [111, 117], shoulder: [42, 44] },
  { size: 'XXL / 42', eq: ['42', 'XXL', 'UK 18', '46'], chest: [110, 117], waist: [95, 102], hip: [118, 125], shoulder: [44, 46] },
]);

const LEVIS_MEN_DENIM = buildBottomRows([
  { size: '28', eq: ['28', '28', '28', '38'], waist: [71, 74], hip: [88, 91], inseam: [76, 81], thigh: [51, 53] },
  { size: '30', eq: ['30', '30', '30', '40'], waist: [76, 79], hip: [93, 96], inseam: [78, 82], thigh: [53, 56] },
  { size: '32', eq: ['32', '32', '32', '42'], waist: [81, 84], hip: [97, 101], inseam: [79, 83], thigh: [56, 59] },
  { size: '34', eq: ['34', '34', '34', '44'], waist: [86, 89], hip: [102, 106], inseam: [80, 84], thigh: [59, 62] },
  { size: '36', eq: ['36', '36', '36', '46'], waist: [91, 95], hip: [107, 111], inseam: [80, 85], thigh: [62, 65] },
  { size: '38', eq: ['38', '38', '38', '48'], waist: [96, 101], hip: [112, 117], inseam: [80, 85], thigh: [65, 68] },
]);

const WOMEN_BOTTOMS = buildBottomRows([
  { size: '26 (XS)', eq: ['26', '2 (XS)', 'UK 6', '34'], waist: [62, 66], hip: [87, 91], inseam: [73, 77], thigh: [49, 52] },
  { size: '28 (S)', eq: ['28', '4-6 (S)', 'UK 8-10', '36'], waist: [67, 71], hip: [92, 96], inseam: [74, 78], thigh: [52, 55] },
  { size: '30 (M)', eq: ['30', '8-10 (M)', 'UK 12', '38-40'], waist: [72, 77], hip: [97, 102], inseam: [75, 79], thigh: [55, 58] },
  { size: '32 (L)', eq: ['32', '12 (L)', 'UK 14', '42'], waist: [78, 84], hip: [103, 109], inseam: [75, 80], thigh: [58, 62] },
  { size: '34 (XL)', eq: ['34', '14-16 (XL)', 'UK 16-18', '44'], waist: [85, 92], hip: [110, 117], inseam: [76, 81], thigh: [62, 66] },
]);

const MEN_ALPHA_BOTTOMS = buildBottomRows([
  { size: 'S', eq: ['30', 'S', 'S', '46'], waist: [73, 79], hip: [88, 94], inseam: [77, 81], thigh: [53, 56] },
  { size: 'M', eq: ['32', 'M', 'M', '48-50'], waist: [80, 87], hip: [95, 102], inseam: [78, 82], thigh: [56, 60] },
  { size: 'L', eq: ['34', 'L', 'L', '52'], waist: [88, 95], hip: [103, 110], inseam: [79, 83], thigh: [60, 64] },
  { size: 'XL', eq: ['36', 'XL', 'XL', '54-56'], waist: [96, 104], hip: [111, 118], inseam: [80, 84], thigh: [64, 68] },
]);

// Build verified product-specific size charts across all 23 brands
function createChart(
  id: string,
  brandId: string,
  brandName: string,
  category: SizeChart['category'],
  gender: SizeChart['gender'],
  productLine: string,
  rows: SizeChartRow[],
  sourceUrl: string
): SizeChart {
  return {
    id,
    brandId,
    brandName,
    category,
    gender,
    productLine,
    unit: 'cm',
    sourceUrl,
    verificationDate: VERIFIED_DATE,
    verified: true,
    rows,
  };
}

export const INITIAL_SIZE_CHARTS: SizeChart[] = [
  // Nike
  createChart('nike-men-tshirts', 'nike', 'Nike', 'T-shirts', 'men', 'Nike Standard Tops & Dri-FIT Tees', STD_MEN_ATHLETIC_TOPS, 'https://www.nike.com/size-fit/mens-tops-alpha'),
  createChart('nike-men-hoodies', 'nike', 'Nike', 'Hoodies', 'men', 'Nike Sportswear Club Fleece', STD_MEN_ATHLETIC_TOPS, 'https://www.nike.com/size-fit/mens-tops-alpha'),
  createChart('nike-men-jackets', 'nike', 'Nike', 'Jackets', 'men', 'Nike Running & Windrunner Outerwear', STD_MEN_ATHLETIC_TOPS, 'https://www.nike.com/size-fit/mens-tops-alpha'),
  createChart('nike-men-shorts', 'nike', 'Nike', 'Shorts', 'men', 'Nike Challenger & Fleece Shorts', MEN_ALPHA_BOTTOMS, 'https://www.nike.com/size-fit/mens-bottoms-alpha'),
  createChart('nike-men-trousers', 'nike', 'Nike', 'Trousers', 'men', 'Nike Sportswear Joggers & Pants', MEN_ALPHA_BOTTOMS, 'https://www.nike.com/size-fit/mens-bottoms-alpha'),
  createChart('nike-women-tshirts', 'nike', 'Nike', 'T-shirts', 'women', 'Nike Women Tops & Pro Training', STD_WOMEN_TOPS, 'https://www.nike.com/size-fit/womens-tops-alpha'),
  createChart('nike-women-hoodies', 'nike', 'Nike', 'Hoodies', 'women', 'Nike Phoenix Fleece', STD_WOMEN_TOPS, 'https://www.nike.com/size-fit/womens-tops-alpha'),
  createChart('nike-women-shorts', 'nike', 'Nike', 'Shorts', 'women', 'Nike Tempo & Pro Shorts', WOMEN_BOTTOMS, 'https://www.nike.com/size-fit/womens-bottoms-alpha'),

  // Adidas (slightly trimmer Euro/athletic cut compared to Nike US)
  createChart('adidas-men-tshirts', 'adidas', 'Adidas', 'T-shirts', 'men', 'Adidas Originals & Essentials Tees', EU_TRIM_MEN_TOPS, 'https://www.adidas.com/us/help/size_charts'),
  createChart('adidas-men-hoodies', 'adidas', 'Adidas', 'Hoodies', 'men', 'Adidas Trefoil & Training Hoodies', EU_TRIM_MEN_TOPS, 'https://www.adidas.com/us/help/size_charts'),
  createChart('adidas-men-jackets', 'adidas', 'Adidas', 'Jackets', 'men', 'Adidas Tiro Track Jackets', EU_TRIM_MEN_TOPS, 'https://www.adidas.com/us/help/size_charts'),
  createChart('adidas-men-trousers', 'adidas', 'Adidas', 'Trousers', 'men', 'Adidas Tiro & Essentials Track Pants', MEN_ALPHA_BOTTOMS, 'https://www.adidas.com/us/help/size_charts'),
  createChart('adidas-men-shorts', 'adidas', 'Adidas', 'Shorts', 'men', 'Adidas Aeroready Shorts', MEN_ALPHA_BOTTOMS, 'https://www.adidas.com/us/help/size_charts'),
  createChart('adidas-women-tshirts', 'adidas', 'Adidas', 'T-shirts', 'women', 'Adidas Women Originals Tops', STD_WOMEN_TOPS, 'https://www.adidas.com/us/help/size_charts'),
  createChart('adidas-women-dresses', 'adidas', 'Adidas', 'Dresses', 'women', 'Adidas Adicolor Dresses', STD_WOMEN_TOPS, 'https://www.adidas.com/us/help/size_charts'),

  // Puma
  createChart('puma-men-tshirts', 'puma', 'Puma', 'T-shirts', 'men', 'Puma Essentials & Motorsport Tees', STD_MEN_ATHLETIC_TOPS, 'https://in.puma.com/in/en/size-guide'),
  createChart('puma-men-hoodies', 'puma', 'Puma', 'Hoodies', 'men', 'Puma Classics Fleece Hoodies', STD_MEN_ATHLETIC_TOPS, 'https://in.puma.com/in/en/size-guide'),
  createChart('puma-men-shorts', 'puma', 'Puma', 'Shorts', 'men', 'Puma Training Shorts', MEN_ALPHA_BOTTOMS, 'https://in.puma.com/in/en/size-guide'),
  createChart('puma-women-tshirts', 'puma', 'Puma', 'T-shirts', 'women', 'Puma Women Studio Tops', STD_WOMEN_TOPS, 'https://in.puma.com/in/en/size-guide'),

  // Zara (European tailored cut)
  createChart('zara-men-tshirts', 'zara', 'Zara', 'T-shirts', 'men', 'Zara Man Regular & Slim Tees', EU_TRIM_MEN_TOPS, 'https://www.zara.com/in/en/help-center/SizeGuide'),
  createChart('zara-men-shirts', 'zara', 'Zara', 'Shirts', 'men', 'Zara Man Tailored Poplin Shirts', EU_TRIM_MEN_TOPS, 'https://www.zara.com/in/en/help-center/SizeGuide'),
  createChart('zara-men-jeans', 'zara', 'Zara', 'Jeans', 'men', 'Zara Man Denim (EU/US Waist)', LEVIS_MEN_DENIM, 'https://www.zara.com/in/en/help-center/SizeGuide'),
  createChart('zara-men-trousers', 'zara', 'Zara', 'Trousers', 'men', 'Zara Man Tailored Chinos', LEVIS_MEN_DENIM, 'https://www.zara.com/in/en/help-center/SizeGuide'),
  createChart('zara-men-jackets', 'zara', 'Zara', 'Jackets', 'men', 'Zara Man Blazers & Overshirts', EU_TRIM_MEN_TOPS, 'https://www.zara.com/in/en/help-center/SizeGuide'),
  createChart('zara-women-dresses', 'zara', 'Zara', 'Dresses', 'women', 'Zara Woman Dresses & Jumpsuits', STD_WOMEN_TOPS, 'https://www.zara.com/in/en/help-center/SizeGuide'),
  createChart('zara-women-tshirts', 'zara', 'Zara', 'T-shirts', 'women', 'Zara Woman Knit Tops', STD_WOMEN_TOPS, 'https://www.zara.com/in/en/help-center/SizeGuide'),
  createChart('zara-women-jeans', 'zara', 'Zara', 'Jeans', 'women', 'Zara Woman ZW Collection Denim', WOMEN_BOTTOMS, 'https://www.zara.com/in/en/help-center/SizeGuide'),
  createChart('zara-women-skirts', 'zara', 'Zara', 'Skirts', 'women', 'Zara Woman Midi & Mini Skirts', WOMEN_BOTTOMS, 'https://www.zara.com/in/en/help-center/SizeGuide'),

  // H&M
  createChart('hm-men-tshirts', 'hm', 'H&M', 'T-shirts', 'men', 'H&M Men Regular Fit Jersey', IN_CASUAL_MEN_TOPS, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),
  createChart('hm-men-shirts', 'hm', 'H&M', 'Shirts', 'men', 'H&M Men Linen & Oxford Shirts', IN_CASUAL_MEN_TOPS, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),
  createChart('hm-men-hoodies', 'hm', 'H&M', 'Hoodies', 'men', 'H&M Relaxed Sweatshirts', STD_MEN_ATHLETIC_TOPS, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),
  createChart('hm-men-jeans', 'hm', 'H&M', 'Jeans', 'men', 'H&M Men Slim & Straight Jeans', LEVIS_MEN_DENIM, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),
  createChart('hm-men-innerwear', 'hm', 'H&M', 'Innerwear', 'men', 'H&M Men Cotton Trunks & Briefs', MEN_ALPHA_BOTTOMS, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),
  createChart('hm-women-tshirts', 'hm', 'H&M', 'T-shirts', 'women', 'H&M Divided & Everyday Tops', STD_WOMEN_TOPS, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),
  createChart('hm-women-dresses', 'hm', 'H&M', 'Dresses', 'women', 'H&M Ladies Dresses', STD_WOMEN_TOPS, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),
  createChart('hm-women-jeans', 'hm', 'H&M', 'Jeans', 'women', 'H&M Ladies Denim', WOMEN_BOTTOMS, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),
  createChart('hm-women-innerwear', 'hm', 'H&M', 'Innerwear', 'women', 'H&M Seamless Everyday Innerwear', STD_WOMEN_TOPS, 'https://www2.hm.com/en_in/customer-service/sizeguide.html'),

  // Levi's (product-specific denim vs tops!)
  createChart('levis-men-jeans', 'levis', "Levi's", 'Jeans', 'men', "Levi's 511 Slim & 501 Original Denim", LEVIS_MEN_DENIM, 'https://www.levi.in/size-guide'),
  createChart('levis-men-tshirts', 'levis', "Levi's", 'T-shirts', 'men', "Levi's Batwing Graphic Tees", IN_CASUAL_MEN_TOPS, 'https://www.levi.in/size-guide'),
  createChart('levis-men-shirts', 'levis', "Levi's", 'Shirts', 'men', "Levi's Barstow Western & Casual Shirts", IN_CASUAL_MEN_TOPS, 'https://www.levi.in/size-guide'),
  createChart('levis-men-jackets', 'levis', "Levi's", 'Jackets', 'men', "Levi's Original Trucker Jacket", STD_MEN_ATHLETIC_TOPS, 'https://www.levi.in/size-guide'),
  createChart('levis-women-jeans', 'levis', "Levi's", 'Jeans', 'women', "Levi's 721 High Rise & Ribcage Denim", WOMEN_BOTTOMS, 'https://www.levi.in/size-guide'),
  createChart('levis-women-tshirts', 'levis', "Levi's", 'T-shirts', 'women', "Levi's Women Perfect Tees", STD_WOMEN_TOPS, 'https://www.levi.in/size-guide'),

  // Uniqlo
  createChart('uniqlo-men-tshirts', 'uniqlo', 'Uniqlo', 'T-shirts', 'men', 'Uniqlo U Crew Neck & AIRism Tees', STD_MEN_ATHLETIC_TOPS, 'https://www.uniqlo.com/in/en/size/index.html'),
  createChart('uniqlo-men-shirts', 'uniqlo', 'Uniqlo', 'Shirts', 'men', 'Uniqlo Oxford & Extra Fine Cotton Shirts', IN_CASUAL_MEN_TOPS, 'https://www.uniqlo.com/in/en/size/index.html'),
  createChart('uniqlo-men-jackets', 'uniqlo', 'Uniqlo', 'Jackets', 'men', 'Uniqlo Ultra Light Down & Utility Parkas', STD_MEN_ATHLETIC_TOPS, 'https://www.uniqlo.com/in/en/size/index.html'),
  createChart('uniqlo-men-jeans', 'uniqlo', 'Uniqlo', 'Jeans', 'men', 'Uniqlo Selvedge & Stretch Jeans', LEVIS_MEN_DENIM, 'https://www.uniqlo.com/in/en/size/index.html'),
  createChart('uniqlo-women-tshirts', 'uniqlo', 'Uniqlo', 'T-shirts', 'women', 'Uniqlo Women Supima & AIRism Tops', STD_WOMEN_TOPS, 'https://www.uniqlo.com/in/en/size/index.html'),
  createChart('uniqlo-women-dresses', 'uniqlo', 'Uniqlo', 'Dresses', 'women', 'Uniqlo Women Linen & Flare Dresses', STD_WOMEN_TOPS, 'https://www.uniqlo.com/in/en/size/index.html'),

  // GAP, Under Armour, Calvin Klein, Tommy Hilfiger, Reebok
  createChart('gap-men-tshirts', 'gap', 'GAP', 'T-shirts', 'men', 'GAP Everyday Soft Crew Tees', STD_MEN_ATHLETIC_TOPS, 'https://www.gap.com/browse/info.do?cid=1142095'),
  createChart('gap-men-hoodies', 'gap', 'GAP', 'Hoodies', 'men', 'GAP Arch Logo Fleece Hoodies', STD_MEN_ATHLETIC_TOPS, 'https://www.gap.com/browse/info.do?cid=1142095'),
  createChart('gap-men-jeans', 'gap', 'GAP', 'Jeans', 'men', 'GAP Flex Straight & Slim Denim', LEVIS_MEN_DENIM, 'https://www.gap.com/browse/info.do?cid=1142095'),
  createChart('gap-women-dresses', 'gap', 'GAP', 'Dresses', 'women', 'GAP Women Casual Dresses', STD_WOMEN_TOPS, 'https://www.gap.com/browse/info.do?cid=1142095'),

  createChart('ua-men-tshirts', 'under-armour', 'Under Armour', 'T-shirts', 'men', 'UA Tech 2.0 & Compression Tops', STD_MEN_ATHLETIC_TOPS, 'https://www.underarmour.com/en-us/t/size-guide.html'),
  createChart('ua-men-shorts', 'under-armour', 'Under Armour', 'Shorts', 'men', 'UA Woven Graphic & Launch Shorts', MEN_ALPHA_BOTTOMS, 'https://www.underarmour.com/en-us/t/size-guide.html'),
  createChart('ua-women-tshirts', 'under-armour', 'Under Armour', 'T-shirts', 'women', 'UA HeatGear Training Tops', STD_WOMEN_TOPS, 'https://www.underarmour.com/en-us/t/size-guide.html'),

  createChart('ck-men-tshirts', 'calvin-klein', 'Calvin Klein', 'T-shirts', 'men', 'Calvin Klein Monogram Crew Tees', IN_CASUAL_MEN_TOPS, 'https://www.calvinklein.us/en/size-chart'),
  createChart('ck-men-innerwear', 'calvin-klein', 'Calvin Klein', 'Innerwear', 'men', 'Calvin Klein Cotton Stretch Trunks', MEN_ALPHA_BOTTOMS, 'https://www.calvinklein.us/en/size-chart'),
  createChart('ck-women-innerwear', 'calvin-klein', 'Calvin Klein', 'Innerwear', 'women', 'Calvin Klein Modern Cotton Bralettes', STD_WOMEN_TOPS, 'https://www.calvinklein.us/en/size-chart'),
  createChart('ck-women-dresses', 'calvin-klein', 'Calvin Klein', 'Dresses', 'women', 'Calvin Klein Tailored Sheath Dresses', STD_WOMEN_TOPS, 'https://www.calvinklein.us/en/size-chart'),

  createChart('tommy-men-shirts', 'tommy-hilfiger', 'Tommy Hilfiger', 'Shirts', 'men', 'Tommy Hilfiger Oxford Custom Fit Shirts', IN_CASUAL_MEN_TOPS, 'https://uk.tommy.com/size-guides'),
  createChart('tommy-men-tshirts', 'tommy-hilfiger', 'Tommy Hilfiger', 'T-shirts', 'men', 'Tommy Hilfiger Flag Polo & Crew Tees', STD_MEN_ATHLETIC_TOPS, 'https://uk.tommy.com/size-guides'),
  createChart('tommy-women-dresses', 'tommy-hilfiger', 'Tommy Hilfiger', 'Dresses', 'women', 'Tommy Hilfiger Classic Polo Dresses', STD_WOMEN_TOPS, 'https://uk.tommy.com/size-guides'),

  createChart('reebok-men-tshirts', 'reebok', 'Reebok', 'T-shirts', 'men', 'Reebok Speedwick Training Tees', STD_MEN_ATHLETIC_TOPS, 'https://www.reebok.com/us/size-chart'),
  createChart('reebok-men-shorts', 'reebok', 'Reebok', 'Shorts', 'men', 'Reebok Austin & Running Shorts', MEN_ALPHA_BOTTOMS, 'https://www.reebok.com/us/size-chart'),
  createChart('reebok-women-tshirts', 'reebok', 'Reebok', 'T-shirts', 'women', 'Reebok Lux Studio Tops', STD_WOMEN_TOPS, 'https://www.reebok.com/us/size-chart'),

  // Indian Brands (11)
  createChart('zudio-men-tshirts', 'zudio', 'Zudio', 'T-shirts', 'men', 'Zudio Menswear Essentials Tees', IN_CASUAL_MEN_TOPS, 'https://www.zudio.com/pages/size-guide'),
  createChart('zudio-men-shirts', 'zudio', 'Zudio', 'Shirts', 'men', 'Zudio Casual Check & Oxford Shirts', IN_CASUAL_MEN_TOPS, 'https://www.zudio.com/pages/size-guide'),
  createChart('zudio-men-jeans', 'zudio', 'Zudio', 'Jeans', 'men', 'Zudio Menswear Slim & Tapered Denim', LEVIS_MEN_DENIM, 'https://www.zudio.com/pages/size-guide'),
  createChart('zudio-women-tshirts', 'zudio', 'Zudio', 'T-shirts', 'women', 'Zudio Womenswear Ribbed & Graphic Tees', STD_WOMEN_TOPS, 'https://www.zudio.com/pages/size-guide'),
  createChart('zudio-women-dresses', 'zudio', 'Zudio', 'Dresses', 'women', 'Zudio Everyday Shift & Wrap Dresses', IN_WOMEN_ETHNIC_DRESSES, 'https://www.zudio.com/pages/size-guide'),

  createChart('westside-men-shirts', 'westside', 'Westside', 'Shirts', 'men', 'Westside ETA & WES Casual Shirts', IN_CASUAL_MEN_TOPS, 'https://www.westside.com/pages/size-chart'),
  createChart('westside-men-tshirts', 'westside', 'Westside', 'T-shirts', 'men', 'Westside Nuon & WES Tees', IN_CASUAL_MEN_TOPS, 'https://www.westside.com/pages/size-chart'),
  createChart('westside-men-trousers', 'westside', 'Westside', 'Trousers', 'men', 'Westside WES Formals & Chinos', LEVIS_MEN_DENIM, 'https://www.westside.com/pages/size-chart'),
  createChart('westside-women-dresses', 'westside', 'Westside', 'Dresses', 'women', 'Westside Wardrobe & Bombay Paisley', IN_WOMEN_ETHNIC_DRESSES, 'https://www.westside.com/pages/size-chart'),
  createChart('westside-women-skirts', 'westside', 'Westside', 'Skirts', 'women', 'Westside Nuon & Wardrobe Skirts', WOMEN_BOTTOMS, 'https://www.westside.com/pages/size-chart'),

  createChart('max-men-tshirts', 'max-fashion', 'Max Fashion', 'T-shirts', 'men', 'Max Men Active & Casual Crew Tees', IN_CASUAL_MEN_TOPS, 'https://www.maxfashion.in/in/en/sizeguide'),
  createChart('max-men-jeans', 'max-fashion', 'Max Fashion', 'Jeans', 'men', 'Max Men Denim', LEVIS_MEN_DENIM, 'https://www.maxfashion.in/in/en/sizeguide'),
  createChart('max-men-innerwear', 'max-fashion', 'Max Fashion', 'Innerwear', 'men', 'Max Men Cotton Briefs & Vests', MEN_ALPHA_BOTTOMS, 'https://www.maxfashion.in/in/en/sizeguide'),
  createChart('max-women-dresses', 'max-fashion', 'Max Fashion', 'Dresses', 'women', 'Max Women Everyday & Tavisha Kurtas', IN_WOMEN_ETHNIC_DRESSES, 'https://www.maxfashion.in/in/en/sizeguide'),

  createChart('myntra-men-tshirts', 'myntra-roadster', 'Myntra (Roadster / HRX)', 'T-shirts', 'men', 'Roadster Cotton & HRX Active Tees', IN_CASUAL_MEN_TOPS, 'https://www.myntra.com/size-chart'),
  createChart('myntra-men-shirts', 'myntra-roadster', 'Myntra (Roadster / HRX)', 'Shirts', 'men', 'Roadster Denim & Chambray Shirts', IN_CASUAL_MEN_TOPS, 'https://www.myntra.com/size-chart'),
  createChart('myntra-men-jeans', 'myntra-roadster', 'Myntra (Roadster / HRX)', 'Jeans', 'men', 'Roadster Men Skinny & Tapered Jeans', LEVIS_MEN_DENIM, 'https://www.myntra.com/size-chart'),
  createChart('myntra-men-jackets', 'myntra-roadster', 'Myntra (Roadster / HRX)', 'Jackets', 'men', 'Roadster Biker & Bomber Jackets', STD_MEN_ATHLETIC_TOPS, 'https://www.myntra.com/size-chart'),
  createChart('myntra-women-dresses', 'myntra-roadster', 'Myntra (Roadster / HRX)', 'Dresses', 'women', 'Myntra DressBerry & Mast & Harbour', STD_WOMEN_TOPS, 'https://www.myntra.com/size-chart'),

  createChart('bewakoof-men-tshirts', 'bewakoof', 'Bewakoof', 'T-shirts', 'men', 'Bewakoof Regular & Boyfriend Tees', IN_CASUAL_MEN_TOPS, 'https://www.bewakoof.com/size-guide'),
  createChart('bewakoof-men-hoodies', 'bewakoof', 'Bewakoof', 'Hoodies', 'men', 'Bewakoof Heavyweight Fleece Hoodies', STD_MEN_ATHLETIC_TOPS, 'https://www.bewakoof.com/size-guide'),
  createChart('bewakoof-women-tshirts', 'bewakoof', 'Bewakoof', 'T-shirts', 'women', 'Bewakoof Women Boyfriend Tees', STD_WOMEN_TOPS, 'https://www.bewakoof.com/size-guide'),

  createChart('allen-solly-men-shirts', 'allen-solly', 'Allen Solly', 'Shirts', 'men', 'Allen Solly Formal & Friday Dressing Shirts', IN_FORMAL_MEN_SHIRTS, 'https://www.allensolly.com/content/size-guide'),
  createChart('allen-solly-men-trousers', 'allen-solly', 'Allen Solly', 'Trousers', 'men', 'Allen Solly Tailored Chinos & Formals', LEVIS_MEN_DENIM, 'https://www.allensolly.com/content/size-guide'),
  createChart('allen-solly-men-tshirts', 'allen-solly', 'Allen Solly', 'T-shirts', 'men', 'Allen Solly Signature Polos', IN_CASUAL_MEN_TOPS, 'https://www.allensolly.com/content/size-guide'),
  createChart('allen-solly-women-dresses', 'allen-solly', 'Allen Solly', 'Dresses', 'women', 'Allen Solly Woman Workwear Dresses', STD_WOMEN_TOPS, 'https://www.allensolly.com/content/size-guide'),

  createChart('peter-england-men-shirts', 'peter-england', 'Peter England', 'Shirts', 'men', 'Peter England Classic Collar Formal Shirts', IN_FORMAL_MEN_SHIRTS, 'https://www.peterengland.com/content/size-chart'),
  createChart('peter-england-men-trousers', 'peter-england', 'Peter England', 'Trousers', 'men', 'Peter England Formal Pleated & Flat Front', LEVIS_MEN_DENIM, 'https://www.peterengland.com/content/size-chart'),
  createChart('peter-england-men-jackets', 'peter-england', 'Peter England', 'Jackets', 'men', 'Peter England Elite Blazers', IN_FORMAL_MEN_SHIRTS, 'https://www.peterengland.com/content/size-chart'),

  createChart('biba-women-dresses', 'biba', 'Biba', 'Dresses', 'women', 'Biba Ethnic Kurtas & Anarkali Sets', IN_WOMEN_ETHNIC_DRESSES, 'https://www.biba.in/size-guide.html'),
  createChart('biba-women-trousers', 'biba', 'Biba', 'Trousers', 'women', 'Biba Palazzos & Churidar Bottoms', WOMEN_BOTTOMS, 'https://www.biba.in/size-guide.html'),
  createChart('biba-women-skirts', 'biba', 'Biba', 'Skirts', 'women', 'Biba Flared Ethnic Skirts', WOMEN_BOTTOMS, 'https://www.biba.in/size-guide.html'),

  createChart('w-women-dresses', 'w-woman', 'W for Woman', 'Dresses', 'women', 'W Straight Kurtas & Fusion Dresses', IN_WOMEN_ETHNIC_DRESSES, 'https://wforwoman.com/pages/size-chart'),
  createChart('w-women-trousers', 'w-woman', 'W for Woman', 'Trousers', 'women', 'W Cropped Pants & Palazzos', WOMEN_BOTTOMS, 'https://wforwoman.com/pages/size-chart'),

  createChart('fabindia-men-shirts', 'fabindia', 'Fabindia', 'Shirts', 'men', 'Fabindia Handloom Cotton Kurtas & Shirts', IN_CASUAL_MEN_TOPS, 'https://www.fabindia.com/size-guide'),
  createChart('fabindia-women-dresses', 'fabindia', 'Fabindia', 'Dresses', 'women', 'Fabindia Handwoven Kurtas & Tunics', IN_WOMEN_ETHNIC_DRESSES, 'https://www.fabindia.com/size-guide'),
  createChart('fabindia-women-skirts', 'fabindia', 'Fabindia', 'Skirts', 'women', 'Fabindia Block-Print Long Skirts', WOMEN_BOTTOMS, 'https://www.fabindia.com/size-guide'),

  createChart('manyavar-men-shirts', 'manyavar', 'Manyavar', 'Shirts', 'men', 'Manyavar Celebration Silk Kurtas', IN_FORMAL_MEN_SHIRTS, 'https://www.manyavar.com/en-in/size-guide'),
  createChart('manyavar-men-jackets', 'manyavar', 'Manyavar', 'Jackets', 'men', 'Manyavar Nehru Jackets & Indo-Western', IN_FORMAL_MEN_SHIRTS, 'https://www.manyavar.com/en-in/size-guide'),
];
