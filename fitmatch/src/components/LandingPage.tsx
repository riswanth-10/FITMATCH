import React, { useState } from 'react';
import { ArrowRight, Ruler, Shield, Globe2, Layers, CheckCircle2, X } from 'lucide-react';
import { Brand } from '../types/sizing';
import { BrandMark } from './BrandMark';

interface LandingPageProps {
  brands: Brand[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onStartProfile: () => void;
  onExploreBrands: () => void;
  onSelectBrand: (brandId: string) => void;
  onOpenCompare: () => void;
}

type LegalTopic = 'about' | 'contact' | 'privacy' | 'terms' | null;

const SAMPLE_STORIES = [
  {
    name: 'Rohan Kulkarni',
    meta: 'Product Designer · Bengaluru (Sample Story)',
    quote:
      'I kept returning Zara shirts because my M in Nike fits like an L in European cuts. Entering my 96 cm chest once showed me M for Nike and L for Zara—zero returns on my last four orders.',
    metrics: 'Chest 96 cm · Waist 82 cm · 0 returns across 4 brands',
  },
  {
    name: 'Ananya Sharma',
    meta: 'Graduate Student · Delhi & London (Sample Story)',
    quote:
      'Switching between Biba ethnic kurtas in India and H&M or Zara in the UK used to mean ordering two sizes every time. FITMATCH maps bust, waist, and hip separately by category.',
    metrics: 'Bust 90 cm · Waist 74 cm · Verified IN/UK/EU mapping',
  },
  {
    name: 'Marcus Bennett',
    meta: 'Operations Lead · Singapore (Sample Story)',
    quote:
      'Having both formal collar shirts from Allen Solly and 511 jeans from Levi’s calibrated in one dashboard saves hours. Whenever a brand chart is missing, it tells me honestly instead of guessing.',
    metrics: 'Waist 84 cm · Collar 40 cm · Saved 3 fit profiles',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  brands,
  darkMode,
  onToggleDarkMode,
  onStartProfile,
  onExploreBrands,
  onSelectBrand,
  onOpenCompare,
}) => {
  const [legalModal, setLegalModal] = useState<LegalTopic>(null);

  const indianBrands = brands.filter((b) => b.market === 'India');
  const intlBrands = brands.filter((b) => b.market === 'International');

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Section */}
      <section className="pt-8 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-8">
            <div className="space-y-6">
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Universal Fit Intelligence · Men &amp; Women · India &amp; Worldwide
              </div>

              <h1
                className="font-display font-semibold tracking-tight text-zinc-950 dark:text-white leading-[1.06]"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.85rem)', textWrap: 'balance' }}
              >
                Stop Guessing Your Clothing Size.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
                One body measurement. Every brand. Your perfect fit. Enter your proportions once and get category-accurate size recommendations across Indian and international labels.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onStartProfile}
                  className="px-6 py-3 rounded-xl bg-violet-700 hover:bg-violet-600 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start Your Fit Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onExploreBrands}
                  className="px-6 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Brands
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>{brands.length} Supported Brands</span>
              <span aria-hidden="true">·</span>
              <span>10 Garment Categories</span>
              <span aria-hidden="true">·</span>
              <span>IN / US / UK / EU Conversion</span>
              <span aria-hidden="true">·</span>
              <span>Demo Mode Ready</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[340px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
              <img
                src="/src/assets/images/hero_fitmatch_atelier_1795918871088.jpg"
                alt="FITMATCH precision tailoring atelier with dress form and linen measuring tape"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white">
                <div className="text-xs text-zinc-300 mb-1">One Body. Every Brand. The Perfect Fit.</div>
                <div className="font-display text-lg font-medium">
                  Verified garment geometry mapped to your real measurements.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Illustrative Comparison Strip */}
        <div className="mt-10 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/70 dark:bg-zinc-900/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-zinc-200 dark:border-zinc-800">
            <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Illustrative Cross-Brand Example · Body Profile: Chest 96 cm · Waist 82 cm · Hip 98 cm
            </div>
            <button
              type="button"
              onClick={onOpenCompare}
              className="text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Run with your own measurements
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { brand: 'Nike', category: 'T-shirts', size: 'M', note: 'US Athletic Standard' },
              { brand: 'Adidas', category: 'T-shirts', size: 'L', note: 'Trimmer Euro Cut (Relaxed)' },
              { brand: 'Zara', category: 'Shirts', size: 'M', note: 'EU Tailored Block' },
              { brand: "Levi's", category: 'Jeans (511)', size: '32', note: 'Waist Inch Denim' },
            ].map((item) => (
              <div key={item.brand} className="space-y-1">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  {item.brand} · {item.category}
                </div>
                <div className="font-display text-3xl font-semibold tabular-nums text-zinc-950 dark:text-white">
                  {item.size}
                </div>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">{item.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-8" id="how-it-works">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">How It Works</div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Measure once. Shop across borders without guesswork.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
          {[
            {
              step: '01. Enter or Estimate Measurements',
              body: 'Input centimetre or inch dimensions with anatomical tape guides, or use optional on-device camera alignment to estimate baseline proportions.',
            },
            {
              step: '02. Select Brand, Category & Fit',
              body: 'Choose from 10 garment categories—from formal shirts and denim to ethnic kurtas—and set your preference for Slim, Regular, Relaxed, or Oversized fit.',
            },
            {
              step: '03. Verified Fit & Explanation',
              body: 'FITMATCH compares each relevant axis against product-specific brand charts, reporting your best size, confidence score, closest alternative, and regional equivalents.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="border-t border-zinc-200 dark:border-zinc-800 pt-6 space-y-2.5"
            >
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                {item.step}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why FITMATCH (Asymmetric Bento) */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">Why FITMATCH</div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Engineered around real garment geometry, not generic S/M/L tables.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 bg-zinc-50/50 dark:bg-zinc-900/50 flex flex-col justify-between space-y-6">
            <div className="space-y-3 max-w-xl">
              <Layers className="w-5 h-5 text-violet-700 dark:text-violet-400" />
              <h3 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white">
                Category &amp; Product-Specific Size Charts
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                A brand’s relaxed cotton tee does not use the same block as its tailored formal shirt or slim denim. FITMATCH evaluates only the dimensions that govern each garment—chest and shoulder for tops, waist, hip, and inseam for bottoms—and never fabricates sizes when a verified chart is unavailable.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400 pt-4 border-t border-zinc-200 dark:border-zinc-800">
              <span>T-shirts &amp; Shirts</span>
              <span aria-hidden="true">·</span>
              <span>Jeans &amp; Trousers</span>
              <span aria-hidden="true">·</span>
              <span>Jackets &amp; Hoodies</span>
              <span aria-hidden="true">·</span>
              <span>Dresses &amp; Skirts</span>
              <span aria-hidden="true">·</span>
              <span>Shorts &amp; Innerwear</span>
            </div>
          </div>

          <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 bg-white dark:bg-zinc-900 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <Globe2 className="w-5 h-5 text-violet-700 dark:text-violet-400" />
              <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
                India &amp; Worldwide Markets
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Seamless conversion between Indian (38–46 / ethnic), US, UK, and EU sizing systems across Zudio, Fabindia, Manyavar, Zara, Uniqlo, and Levi’s.
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreBrands}
              className="text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline self-start cursor-pointer"
            >
              Browse all {brands.length} brands
            </button>
          </div>

          <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 bg-white dark:bg-zinc-900 space-y-3">
            <Shield className="w-5 h-5 text-violet-700 dark:text-violet-400" />
            <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
              Privacy-First Body Data
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Your measurements are isolated to your account with one-click deletion. Optional camera estimates stay strictly inside your browser without storing photos.
            </p>
          </div>

          <div className="lg:col-span-2 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 bg-zinc-950 text-white dark:bg-zinc-900 space-y-4">
            <Ruler className="w-5 h-5 text-violet-400" />
            <h3 className="font-display text-2xl font-semibold">
              Explainable Fit Confidence &amp; Multi-Profile Support
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed max-w-2xl">
              See exactly why Size M or Size 32 was recommended—including per-measurement delta in centimetres, closest alternative size, and automatic adjustments for Slim, Regular, Relaxed, or Oversized cuts. Save separate profiles for yourself or family members.
            </p>
          </div>
        </div>
      </section>

      {/* Supported Brands */}
      <section className="space-y-8" id="supported-brands">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-medium text-violet-700 dark:text-violet-400">Supported Brands</div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Indian &amp; International Label Coverage
            </h2>
          </div>
          <button
            type="button"
            onClick={onExploreBrands}
            className="text-sm font-medium text-zinc-950 dark:text-white hover:text-violet-700 dark:hover:text-violet-400 transition-colors cursor-pointer"
          >
            View full directory &rarr;
          </button>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Indian Brands ({indianBrands.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {indianBrands.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => onSelectBrand(brand.id)}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-violet-600 dark:hover:border-violet-500 text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <BrandMark brand={brand} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-zinc-950 dark:text-white truncate">
                      {brand.name}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {brand.sizingRegion} Sizing
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              International Brands ({intlBrands.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {intlBrands.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => onSelectBrand(brand.id)}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-violet-600 dark:hover:border-violet-500 text-left flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <BrandMark brand={brand} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-zinc-950 dark:text-white truncate">
                      {brand.name}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {brand.sizingRegion} Sizing
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Clearly Labelled Sample Testimonials */}
      <section className="space-y-8">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
            Sample Member Stories (Illustrative Content)
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            How unified sizing removes checkout hesitation.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_STORIES.map((story) => (
            <div
              key={story.name}
              className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-white dark:bg-zinc-900 flex flex-col justify-between space-y-5"
            >
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                &ldquo;{story.quote}&rdquo;
              </p>
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
                <div className="text-sm font-semibold text-zinc-950 dark:text-white">{story.name}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">{story.meta}</div>
                <div className="text-[11px] font-mono tabular-nums text-violet-700 dark:text-violet-400 pt-1">
                  {story.metrics}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-12 border-t border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="font-display text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
            FITMATCH
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            One Body. Every Brand. The Perfect Fit.
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-600 dark:text-zinc-400">
          <button type="button" onClick={() => setLegalModal('about')} className="hover:text-zinc-950 dark:hover:text-white cursor-pointer">
            About
          </button>
          <button type="button" onClick={() => setLegalModal('contact')} className="hover:text-zinc-950 dark:hover:text-white cursor-pointer">
            Contact
          </button>
          <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-zinc-950 dark:hover:text-white cursor-pointer">
            Privacy Policy
          </button>
          <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-zinc-950 dark:hover:text-white cursor-pointer">
            Terms
          </button>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="hover:text-zinc-950 dark:hover:text-white cursor-pointer"
          >
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </footer>

      {/* Info Modal for About / Contact / Privacy / Terms */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 relative space-y-4">
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="absolute top-5 right-5 p-2 rounded-lg text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white capitalize">
              {legalModal === 'privacy' ? 'Privacy Policy' : legalModal === 'terms' ? 'Terms of Use' : legalModal}
            </h3>
            {legalModal === 'about' && (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                FITMATCH is a universal clothing size intelligence platform built for shoppers across India and global markets. We map your personal body measurements to brand- and category-specific size charts so you never have to guess between S, M, L, XL, or regional numeric sizing.
              </p>
            )}
            {legalModal === 'contact' && (
              <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <p>For brand size chart verification, retailer API partnerships, or support:</p>
                <p className="font-mono text-xs text-zinc-950 dark:text-white">support@fitmatch.app · Bengaluru &amp; Global</p>
              </div>
            )}
            {legalModal === 'privacy' && (
              <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-violet-700 dark:text-violet-400 shrink-0 mt-0.5" />
                  <span>Body measurements are private to your authenticated profile and protected by owner-only Firestore rules.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-violet-700 dark:text-violet-400 shrink-0 mt-0.5" />
                  <span>Camera-assisted proportion checks run strictly in-browser and never upload or save camera photos.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-violet-700 dark:text-violet-400 shrink-0 mt-0.5" />
                  <span>You can delete individual measurement records or your entire account dataset anytime from your Dashboard.</span>
                </li>
              </ul>
            )}
            {legalModal === 'terms' && (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                FITMATCH recommendations are calculated from published brand size charts and your self-reported measurements or uncalibrated camera estimates. Always verify garment-specific stretch or fabric notes on the brand’s official product page before purchase.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
