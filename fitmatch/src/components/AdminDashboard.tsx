import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import {
  Brand,
  CLOTHING_CATEGORIES,
  ClothingCategory,
  Gender,
  Market,
  SizeChart,
  SizeChartRow,
  SizingRegion,
  UserProfileRecord,
} from '../types/sizing';
import {
  fetchAllUsersAdmin,
  fetchUsageLogsAdmin,
} from '../lib/fitmatchStore';
import { BrandMark } from './BrandMark';

interface AdminDashboardProps {
  brands: Brand[];
  charts: SizeChart[];
  onUpsertBrand: (brand: Brand) => Promise<void>;
  onDeleteBrand: (brandId: string) => Promise<void>;
  onUpsertSizeChart: (chart: SizeChart) => Promise<void>;
  onDeleteSizeChart: (chartId: string) => Promise<void>;
}

type AdminTab = 'brands' | 'charts' | 'missing' | 'users';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  brands,
  charts,
  onUpsertBrand,
  onDeleteBrand,
  onUpsertSizeChart,
  onDeleteSizeChart,
}) => {
  const [tab, setTab] = useState<AdminTab>('brands');
  const [usersList, setUsersList] = useState<UserProfileRecord[]>([]);
  const [usageLogs, setUsageLogs] = useState<
    Array<{ id: string; brandId: string; category: string; gender: string; recommendedSize: string; createdAt: string }>
  >([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Brand Editor State
  const [brandName, setBrandName] = useState('');
  const [brandCountry, setBrandCountry] = useState('India');
  const [brandMarket, setBrandMarket] = useState<Market>('India');
  const [brandRegion, setBrandRegion] = useState<SizingRegion>('IN');
  const [brandWebsite, setBrandWebsite] = useState('https://');
  const [brandSourceUrl, setBrandSourceUrl] = useState('https://');
  const [brandLogoUrl, setBrandLogoUrl] = useState('');
  const [brandAccent, setBrandAccent] = useState('#6D28D9');
  const [brandCategories, setBrandCategories] = useState<ClothingCategory[]>(['T-shirts', 'Shirts']);
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [brandNotice, setBrandNotice] = useState<string | null>(null);

  // Size Chart Editor State
  const [chartBrandId, setChartBrandId] = useState(brands[0]?.id || 'nike');
  const [chartCategory, setChartCategory] = useState<ClothingCategory>('T-shirts');
  const [chartGender, setChartGender] = useState<Gender | 'unisex'>('men');
  const [chartProductLine, setChartProductLine] = useState('');
  const [chartSourceUrl, setChartSourceUrl] = useState('https://');
  const [chartVerified, setChartVerified] = useState(true);
  const [chartRowsText, setChartRowsText] = useState(
    'S | 38 | S | S | 46 | 88-95 | 73-80\nM | 40 | M | M | 48 | 96-103 | 81-88\nL | 42 | L | L | 50 | 104-111 | 89-96\nXL | 44 | XL | XL | 52 | 112-120 | 97-105'
  );
  const [chartNotice, setChartNotice] = useState<string | null>(null);

  useEffect(() => {
    if (tab !== 'users') return;
    setLoadingAnalytics(true);
    Promise.all([fetchAllUsersAdmin(), fetchUsageLogsAdmin()])
      .then(([u, l]) => {
        setUsersList(u);
        setUsageLogs(l);
      })
      .catch(() => {})
      .finally(() => setLoadingAnalytics(false));
  }, [tab]);

  // Compute missing brand+category+gender combinations
  const missingMatrix = useMemo(() => {
    const missing: Array<{ brand: Brand; category: ClothingCategory; gender: Gender }> = [];
    for (const b of brands) {
      for (const cat of b.categories) {
        const genders: Gender[] = cat === 'Dresses' || cat === 'Skirts' ? ['women'] : ['men', 'women'];
        for (const g of genders) {
          const exists = charts.some(
            (c) => c.brandId === b.id && c.category === cat && (c.gender === g || c.gender === 'unisex')
          );
          if (!exists) {
            missing.push({ brand: b, category: cat, gender: g });
          }
        }
      }
    }
    return missing;
  }, [brands, charts]);

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setBrandNotice(null);
    const id =
      editingBrandId ||
      brandName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    if (!id || !brandName.trim()) return;

    const brand: Brand = {
      id,
      name: brandName.trim(),
      country: brandCountry.trim() || 'India',
      market: brandMarket,
      sizingRegion: brandRegion,
      websiteUrl: brandWebsite.trim(),
      logoUrl: brandLogoUrl.trim() || undefined,
      accentHex: brandAccent,
      monogram: brandName.trim().slice(0, 2).toUpperCase(),
      categories: brandCategories.length > 0 ? brandCategories : ['T-shirts'],
      verified: true,
      verificationDate: new Date().toISOString().slice(0, 10),
      sourceUrl: brandSourceUrl.trim() || brandWebsite.trim(),
      isCustom: true,
    };
    await onUpsertBrand(brand);
    setBrandNotice(`Saved brand "${brand.name}" to Firestore.`);
    setEditingBrandId(null);
    setBrandName('');
    setBrandLogoUrl('');
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 150000) {
      setBrandNotice('Please choose an icon/logo image under 150 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.length <= 500) {
        setBrandLogoUrl(reader.result);
      } else {
        setBrandNotice('For uploaded logos over 500 chars, paste a hosted HTTPS logo URL.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveChart = async (e: React.FormEvent) => {
    e.preventDefault();
    setChartNotice(null);
    const brand = brands.find((b) => b.id === chartBrandId);
    if (!brand) return;

    const parsedRows: SizeChartRow[] = chartRowsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split('|').map((p) => p.trim());
        const sizeLabel = parts[0] || 'M';
        const eq = {
          IN: parts[1] || sizeLabel,
          US: parts[2] || sizeLabel,
          UK: parts[3] || sizeLabel,
          EU: parts[4] || sizeLabel,
        };
        const [chestMin, chestMax] = (parts[5] || '92-98').split('-').map(Number);
        const [waistMin, waistMax] = (parts[6] || '78-84').split('-').map(Number);
        return {
          sizeLabel,
          globalEquivalents: eq,
          chestMin: Number.isFinite(chestMin) ? chestMin : undefined,
          chestMax: Number.isFinite(chestMax) ? chestMax : undefined,
          waistMin: Number.isFinite(waistMin) ? waistMin : undefined,
          waistMax: Number.isFinite(waistMax) ? waistMax : undefined,
        };
      });

    if (parsedRows.length === 0) {
      setChartNotice('Add at least one size row.');
      return;
    }

    const id = `${brand.id}-${chartGender}-${chartCategory.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString(36)}`;
    const chart: SizeChart = {
      id,
      brandId: brand.id,
      brandName: brand.name,
      category: chartCategory,
      gender: chartGender,
      productLine: chartProductLine.trim() || `${brand.name} ${chartCategory}`,
      unit: 'cm',
      sourceUrl: chartSourceUrl.trim() || brand.sourceUrl,
      verificationDate: new Date().toISOString().slice(0, 10),
      verified: chartVerified,
      rows: parsedRows,
      isCustom: true,
    };

    await onUpsertSizeChart(chart);
    setChartNotice(`Published size chart "${chart.productLine}" for ${brand.name}.`);
    setChartProductLine('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Authorized Administrator Console</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Brand &amp; Size Chart Governance
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          {(
            [
              ['brands', `Brands (${brands.length})`],
              ['charts', `Size Charts (${charts.length})`],
              ['missing', `Missing (${missingMatrix.length})`],
              ['users', 'Users & Usage'],
            ] as [AdminTab, string][]
          ).map(([t, label]) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === t
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Brands Tab */}
      {tab === 'brands' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveBrand}
            className="lg:col-span-5 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              {editingBrandId ? 'Edit Brand' : 'Add Brand'}
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Brand Name</label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Raymond"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Country</label>
                <input
                  type="text"
                  required
                  value={brandCountry}
                  onChange={(e) => setBrandCountry(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Market</label>
                <select
                  value={brandMarket}
                  onChange={(e) => setBrandMarket(e.target.value as Market)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                >
                  <option value="India">India</option>
                  <option value="International">International</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Region</label>
                <select
                  value={brandRegion}
                  onChange={(e) => setBrandRegion(e.target.value as SizingRegion)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                >
                  <option value="IN">IN</option>
                  <option value="US">US</option>
                  <option value="UK">UK</option>
                  <option value="EU">EU</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Accent Hex</label>
                <input
                  type="color"
                  value={brandAccent}
                  onChange={(e) => setBrandAccent(e.target.value)}
                  className="w-full h-9 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1">Official Website URL</label>
              <input
                type="url"
                required
                value={brandWebsite}
                onChange={(e) => setBrandWebsite(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1">Verification Source URL</label>
              <input
                type="url"
                required
                value={brandSourceUrl}
                onChange={(e) => setBrandSourceUrl(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-zinc-500">Brand Logo URL (Optional)</label>
                <label className="text-[11px] text-violet-700 dark:text-violet-400 inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3 h-3" />
                  <span>Upload tiny SVG</span>
                  <input type="file" accept="image/*" onChange={handleLogoFileUpload} className="hidden" />
                </label>
              </div>
              <input
                type="text"
                value={brandLogoUrl}
                onChange={(e) => setBrandLogoUrl(e.target.value)}
                placeholder="https://..."
                maxLength={500}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <span className="block text-xs text-zinc-500 mb-1.5">Categories</span>
              <div className="flex flex-wrap gap-1.5">
                {CLOTHING_CATEGORIES.map((cat) => {
                  const active = brandCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setBrandCategories((prev) =>
                          active ? prev.filter((c) => c !== cat) : [...prev, cat]
                        )
                      }
                      className={`px-2 py-1 text-[11px] rounded-md border cursor-pointer ${
                        active
                          ? 'border-violet-700 bg-violet-700 text-white'
                          : 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {brandNotice && <div className="text-xs text-emerald-700 dark:text-emerald-400">{brandNotice}</div>}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-violet-700 hover:bg-violet-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingBrandId ? 'Update Brand' : 'Save Brand to Registry'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden">
            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                  <tr>
                    <th className="py-3 px-4">Brand</th>
                    <th className="py-3 px-4">Market</th>
                    <th className="py-3 px-4">Categories</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {brands.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <BrandMark brand={b} size="sm" />
                          <div>
                            <div className="font-semibold text-zinc-950 dark:text-white">{b.name}</div>
                            <div className="text-[11px] text-zinc-500">{b.country}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                        {b.market} · {b.sizingRegion}
                      </td>
                      <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400 max-w-xs truncate">
                        {b.categories.join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBrandId(b.id);
                            setBrandName(b.name);
                            setBrandCountry(b.country);
                            setBrandMarket(b.market);
                            setBrandRegion(b.sizingRegion);
                            setBrandWebsite(b.websiteUrl);
                            setBrandSourceUrl(b.sourceUrl);
                            setBrandLogoUrl(b.logoUrl || '');
                            setBrandAccent(b.accentHex);
                            setBrandCategories(b.categories);
                          }}
                          className="text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        {b.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteBrand(b.id)}
                            className="text-rose-600 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Charts Tab */}
      {tab === 'charts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveChart}
            className="lg:col-span-5 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Add / Verify Product Size Chart
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Brand</label>
                <select
                  value={chartBrandId}
                  onChange={(e) => setChartBrandId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Category</label>
                <select
                  value={chartCategory}
                  onChange={(e) => setChartCategory(e.target.value as ClothingCategory)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                >
                  {CLOTHING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Gender</label>
                <select
                  value={chartGender}
                  onChange={(e) => setChartGender(e.target.value as Gender | 'unisex')}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                >
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Product Line</label>
                <input
                  type="text"
                  required
                  value={chartProductLine}
                  onChange={(e) => setChartProductLine(e.target.value)}
                  placeholder="e.g. Slim Fit Poplin"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1">Verified Chart Source URL</label>
              <input
                type="url"
                required
                value={chartSourceUrl}
                onChange={(e) => setChartSourceUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1">
                Size Rows (cm) · Format: Size | IN | US | UK | EU | ChestMin-Max | WaistMin-Max
              </label>
              <textarea
                rows={5}
                value={chartRowsText}
                onChange={(e) => setChartRowsText(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={chartVerified}
                onChange={(e) => setChartVerified(e.target.checked)}
              />
              <span>Mark size chart source as verified</span>
            </label>

            {chartNotice && (
              <div className="text-xs text-emerald-700 dark:text-emerald-400">{chartNotice}</div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-violet-700 hover:bg-violet-600 text-white text-xs font-medium cursor-pointer"
            >
              Publish Verified Size Chart
            </button>
          </form>

          <div className="lg:col-span-7 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden">
            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                  <tr>
                    <th className="py-3 px-4">Brand / Product Line</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Rows</th>
                    <th className="py-3 px-4">Verified</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {charts.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-zinc-950 dark:text-white">{c.brandName}</div>
                        <div className="text-[11px] text-zinc-500">{c.productLine}</div>
                      </td>
                      <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                        {c.gender} · {c.category}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums">{c.rows.length}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{c.verificationDate}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {c.isCustom ? (
                          <button
                            type="button"
                            onClick={() => onDeleteSizeChart(c.id)}
                            className="text-rose-600 hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        ) : (
                          <span className="text-[11px] text-zinc-400">Baseline</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Missing Size Charts Tab */}
      {tab === 'missing' && (
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden">
          <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                Missing Size Charts Queue ({missingMatrix.length})
              </h2>
              <p className="text-xs text-zinc-500">
                FITMATCH displays &ldquo;Size chart not yet available.&rdquo; for these combinations until an admin publishes a verified chart.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[540px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <tr>
                  <th className="py-3 px-4">Brand</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Gender</th>
                  <th className="py-3 px-4 text-right">Resolve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {missingMatrix.slice(0, 60).map((m) => (
                  <tr key={`${m.brand.id}-${m.category}-${m.gender}`}>
                    <td className="py-3 px-4 font-semibold text-zinc-950 dark:text-white">
                      {m.brand.name}
                    </td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">{m.category}</td>
                    <td className="py-3 px-4 capitalize text-zinc-600 dark:text-zinc-400">{m.gender}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setChartBrandId(m.brand.id);
                          setChartCategory(m.category);
                          setChartGender(m.gender);
                          setChartProductLine(`${m.brand.name} ${m.category}`);
                          setChartSourceUrl(m.brand.sourceUrl);
                          setTab('charts');
                        }}
                        className="text-violet-700 dark:text-violet-400 font-medium hover:underline cursor-pointer"
                      >
                        Add Verified Chart
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users & Usage Analytics Tab */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Registered Users ({usersList.length})
            </h2>
            {loadingAnalytics ? (
              <p className="text-xs text-zinc-500">Loading user directory...</p>
            ) : usersList.length === 0 ? (
              <p className="text-xs text-zinc-500">No persisted user records found yet.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {usersList.map((u) => (
                  <div
                    key={u.uid}
                    className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-zinc-950 dark:text-white">{u.displayName}</div>
                      <div className="text-zinc-500">{u.email || u.uid}</div>
                    </div>
                    <div className="text-zinc-500 font-mono">
                      {u.preferredUnit} · {u.preferredFit}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Recommendation Usage Events ({usageLogs.length})
            </h2>
            {loadingAnalytics ? (
              <p className="text-xs text-zinc-500">Loading recommendation logs...</p>
            ) : usageLogs.length === 0 ? (
              <p className="text-xs text-zinc-500">No recommendation events logged yet.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {usageLogs.map((l) => (
                  <div
                    key={l.id}
                    className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-semibold text-zinc-950 dark:text-white">{l.brandId}</span> ·{' '}
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {l.gender} {l.category}
                      </span>
                    </div>
                    <div className="font-mono tabular-nums text-violet-700 dark:text-violet-400 font-semibold">
                      Size {l.recommendedSize}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
