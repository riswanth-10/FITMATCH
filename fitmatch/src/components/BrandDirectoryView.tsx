import React, { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { Brand, CLOTHING_CATEGORIES, ClothingCategory, SizeChart } from '../types/sizing';
import { BrandMark } from './BrandMark';

interface BrandDirectoryViewProps {
  brands: Brand[];
  charts: SizeChart[];
  onCheckSize: (brandId: string) => void;
}

export const BrandDirectoryView: React.FC<BrandDirectoryViewProps> = ({
  brands,
  charts,
  onCheckSize,
}) => {
  const [search, setSearch] = useState('');
  const [market, setMarket] = useState<'All' | 'India' | 'International'>('All');
  const [category, setCategory] = useState<'All' | ClothingCategory>('All');

  const filtered = useMemo(() => {
    return brands.filter((b) => {
      if (market !== 'All' && b.market !== market) return false;
      if (category !== 'All' && !b.categories.includes(category)) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          b.name.toLowerCase().includes(q) ||
          b.country.toLowerCase().includes(q) ||
          b.sizingRegion.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [brands, market, category, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
            Verified Sizing Registry
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Indian &amp; International Brand Directory
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Explore {brands.length} supported brands with verified product-line charts, source URLs, and direct store links.
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
          {filtered.length} of {brands.length} brands shown
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by brand, country, or sizing region..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
            {(['All', 'India', 'International'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMarket(m)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  market === m
                    ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | ClothingCategory)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white"
          >
            <option value="All">All Categories</option>
            {CLOTHING_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <p className="text-sm text-zinc-500">No brands match your current filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((brand) => {
            const brandCharts = charts.filter((c) => c.brandId === brand.id);
            return (
              <div
                key={brand.id}
                className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-5 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <BrandMark brand={brand} size="md" />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white truncate">
                          {brand.name}
                        </h3>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">
                          {brand.country} · {brand.market} · {brand.sizingRegion} Standard
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">Categories:</span>{' '}
                    {brand.categories.join(' · ')}
                  </div>

                  <div className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    {brandCharts.length} verified product chart{brandCharts.length === 1 ? '' : 's'} · Updated {brand.verificationDate}
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onCheckSize(brand.id)}
                    className="px-3.5 py-2 rounded-lg bg-violet-700 hover:bg-violet-600 text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Check My Size
                  </button>

                  <div className="flex items-center gap-3 text-xs">
                    <a
                      href={brand.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-500 hover:text-zinc-950 dark:hover:text-white underline"
                    >
                      Size Source
                    </a>
                    <a
                      href={brand.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-700 dark:text-zinc-300 hover:text-violet-700 inline-flex items-center gap-1"
                    >
                      <span>Store</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
