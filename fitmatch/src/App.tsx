import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { INITIAL_BRANDS, INITIAL_SIZE_CHARTS } from './data/brandsDataset';
import {
  ADMIN_EMAIL,
  auth,
  testFirestoreConnection,
} from './lib/firebase';
import {
  deleteAllUserData,
  deleteBrandAdmin,
  deleteComparison,
  deleteHistoryEntry,
  deleteMeasurementProfile,
  deleteSizeChartAdmin,
  ensureUserProfile,
  fetchCustomBrands,
  fetchCustomSizeCharts,
  fetchMeasurementHistory,
  fetchSavedComparisons,
  fetchUserMeasurementProfiles,
  logRecommendationUsage,
  saveComparison,
  saveMeasurementProfile,
  updateUserPreferences,
  upsertBrandAdmin,
  upsertSizeChartAdmin,
} from './lib/fitmatchStore';
import {
  BodyMeasurements,
  Brand,
  ClothingCategory,
  FitPreference,
  Gender,
  MeasurementHistoryEntry,
  MeasurementProfile,
  MeasurementSource,
  MeasurementUnit,
  SavedComparison,
  SizeChart,
  UserProfileRecord,
} from './types/sizing';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthModal } from './components/AuthModal';
import { LandingPage } from './components/LandingPage';
import { MeasurementStudio } from './components/MeasurementStudio';
import { SizeFinderView } from './components/SizeFinderView';
import { CompareDashboard } from './components/CompareDashboard';
import { BrandDirectoryView } from './components/BrandDirectoryView';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';

type AppView = 'home' | 'finder' | 'brands' | 'compare' | 'measure' | 'dashboard' | 'admin';

const DEMO_DEFAULT_PROFILE: MeasurementProfile = {
  id: 'demo-everyday-fit',
  userId: 'demo-guest',
  label: 'Demo Everyday Fit',
  gender: 'men',
  unit: 'cm',
  fitPreference: 'regular',
  source: 'manual',
  measurements: {
    heightCm: 176,
    weightKg: 72,
    chestCm: 96,
    waistCm: 82,
    hipCm: 98,
    shoulderCm: 45,
    neckCm: 39.5,
    sleeveCm: 64,
    inseamCm: 80,
    thighCm: 57,
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function FitmatchShell() {
  const [view, setView] = useState<AppView>('home');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('fitmatch_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userRecord, setUserRecord] = useState<UserProfileRecord | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [demoMode, setDemoMode] = useState(true);

  const [customBrands, setCustomBrands] = useState<Brand[]>([]);
  const [customCharts, setCustomCharts] = useState<SizeChart[]>([]);

  const [profiles, setProfiles] = useState<MeasurementProfile[]>([DEMO_DEFAULT_PROFILE]);
  const [activeProfileId, setActiveProfileId] = useState<string>(DEMO_DEFAULT_PROFILE.id);
  const [history, setHistory] = useState<MeasurementHistoryEntry[]>([]);
  const [comparisons, setComparisons] = useState<SavedComparison[]>([]);
  const [recentlyViewedBrandIds, setRecentlyViewedBrandIds] = useState<string[]>(['nike', 'zara', 'zudio']);
  const [finderBrandId, setFinderBrandId] = useState<string>('nike');
  const [asyncError, setAsyncError] = useState<string | null>(null);

  const loggedKeysRef = useRef<Set<string>>(new Set());

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('fitmatch_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  // Startup Firestore test & load public custom catalog
  useEffect(() => {
    testFirestoreConnection();
    Promise.all([fetchCustomBrands(), fetchCustomSizeCharts()])
      .then(([b, c]) => {
        setCustomBrands(b);
        setCustomCharts(c);
      })
      .catch(() => {
        // Baseline dataset remains active
      });
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user && user.emailVerified) {
        setDemoMode(false);
        try {
          const [record, userProfiles, userHistory, userComparisons] = await Promise.all([
            ensureUserProfile({
              uid: user.uid,
              displayName: user.displayName || user.email?.split('@')[0] || 'FITMATCH Member',
              email: user.email,
            }),
            fetchUserMeasurementProfiles(user.uid),
            fetchMeasurementHistory(user.uid),
            fetchSavedComparisons(user.uid),
          ]);
          setUserRecord(record);
          if (record.recentlyViewedBrands && record.recentlyViewedBrands.length > 0) {
            setRecentlyViewedBrandIds(record.recentlyViewedBrands);
          }
          if (userProfiles.length > 0) {
            setProfiles(userProfiles);
            setActiveProfileId(record.activeProfileId || userProfiles[0].id);
          } else {
            // Seed initial cloud profile from demo defaults so new users are immediately productive
            const initial = await saveMeasurementProfile({
              uid: user.uid,
              label: 'My Everyday Fit',
              gender: DEMO_DEFAULT_PROFILE.gender,
              unit: record.preferredUnit || 'cm',
              fitPreference: record.preferredFit || 'regular',
              source: 'manual',
              measurements: DEMO_DEFAULT_PROFILE.measurements,
              isNew: true,
            });
            setProfiles([initial]);
            setActiveProfileId(initial.id);
          }
          setHistory(userHistory);
          setComparisons(userComparisons);
        } catch (err) {
          setAsyncError(err instanceof Error ? err.message : 'Could not load cloud profile.');
        }
      } else {
        setUserRecord(null);
        setDemoMode(true);
        // Restore local demo state if present
        try {
          const saved = localStorage.getItem('fitmatch_demo_profiles');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setProfiles(parsed);
              setActiveProfileId(parsed[0].id);
            }
          }
        } catch {
          // Ignore
        }
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const allBrands = useMemo(() => {
    const map = new Map<string, Brand>();
    INITIAL_BRANDS.forEach((b) => map.set(b.id, b));
    customBrands.forEach((b) => map.set(b.id, b));
    return Array.from(map.values());
  }, [customBrands]);

  const allCharts = useMemo(() => {
    const map = new Map<string, SizeChart>();
    INITIAL_SIZE_CHARTS.forEach((c) => map.set(c.id, c));
    customCharts.forEach((c) => map.set(c.id, c));
    return Array.from(map.values());
  }, [customCharts]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0] || DEMO_DEFAULT_PROFILE,
    [profiles, activeProfileId]
  );

  const isAdmin = Boolean(
    firebaseUser && firebaseUser.emailVerified && firebaseUser.email === ADMIN_EMAIL
  );

  const isSignedInVerified = Boolean(firebaseUser && firebaseUser.emailVerified);

  const handleSaveProfile = async (params: {
    profileId?: string;
    label: string;
    gender: Gender;
    unit: MeasurementUnit;
    fitPreference: FitPreference;
    source: MeasurementSource;
    measurements: BodyMeasurements;
    isNew?: boolean;
  }) => {
    if (isSignedInVerified && firebaseUser) {
      const saved = await saveMeasurementProfile({
        uid: firebaseUser.uid,
        ...params,
      });
      setProfiles((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
      });
      setActiveProfileId(saved.id);
      await updateUserPreferences(firebaseUser.uid, { activeProfileId: saved.id });
      const refreshedHistory = await fetchMeasurementHistory(firebaseUser.uid);
      setHistory(refreshedHistory);
    } else {
      const id = params.profileId && !params.isNew ? params.profileId : `demo-${Date.now()}`;
      const saved: MeasurementProfile = {
        id,
        userId: 'demo-guest',
        label: params.label,
        gender: params.gender,
        unit: params.unit,
        fitPreference: params.fitPreference,
        source: params.source,
        measurements: params.measurements,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setProfiles((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        const next = exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
        try {
          localStorage.setItem('fitmatch_demo_profiles', JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });
      setActiveProfileId(saved.id);
      setHistory((prev) => [
        {
          id: `demo-hist-${Date.now()}`,
          userId: 'demo-guest',
          profileId: saved.id,
          profileLabel: saved.label,
          gender: saved.gender,
          source: saved.source,
          measurements: saved.measurements,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const handleDeleteProfile = async (profileId: string) => {
    if (isSignedInVerified && firebaseUser) {
      await deleteMeasurementProfile(firebaseUser.uid, profileId);
    }
    setProfiles((prev) => {
      const next = prev.filter((p) => p.id !== profileId);
      if (next.length > 0 && activeProfileId === profileId) {
        setActiveProfileId(next[0].id);
      }
      return next;
    });
  };

  const handleSaveComparison = async (params: {
    title: string;
    profileId: string;
    category: ClothingCategory;
    gender: Gender;
    fitPreference: FitPreference;
    brandIds: string[];
    resultsSummary: SavedComparison['resultsSummary'];
  }) => {
    if (isSignedInVerified && firebaseUser) {
      const saved = await saveComparison({ uid: firebaseUser.uid, ...params });
      setComparisons((prev) => [saved, ...prev]);
    } else {
      const localCmp: SavedComparison = {
        id: `demo-cmp-${Date.now()}`,
        userId: 'demo-guest',
        ...params,
        createdAt: new Date().toISOString(),
      };
      setComparisons((prev) => [localCmp, ...prev]);
    }
  };

  const handleTrackBrandView = (brandId: string) => {
    setRecentlyViewedBrandIds((prev) => {
      const next = [brandId, ...prev.filter((id) => id !== brandId)].slice(0, 8);
      if (isSignedInVerified && firebaseUser) {
        updateUserPreferences(firebaseUser.uid, { recentlyViewedBrands: next }).catch(() => {});
      }
      return next;
    });
  };

  const handleLogRecommendation = (
    brandId: string,
    category: ClothingCategory,
    gender: Gender,
    size: string
  ) => {
    if (!isSignedInVerified) return;
    const dedupeKey = `${brandId}-${category}-${gender}-${size}`;
    if (loggedKeysRef.current.has(dedupeKey)) return;
    loggedKeysRef.current.add(dedupeKey);
    logRecommendationUsage({ brandId, category, gender, recommendedSize: size });
  };

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-100 transition-colors">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xs border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            FITMATCH
          </button>

          {/* Zone 2: Concise Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            {(
              [
                ['finder', 'Size Finder'],
                ['brands', 'Brands'],
                ['compare', 'Compare'],
                ['measure', 'Measure'],
                ['dashboard', 'Dashboard'],
              ] as [AppView, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  view === id
                    ? 'text-zinc-950 dark:text-white underline underline-offset-8 decoration-violet-700 dark:decoration-violet-400 decoration-2'
                    : 'hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  view === 'admin'
                    ? 'text-violet-700 dark:text-violet-400 underline underline-offset-8 decoration-2'
                    : 'text-violet-700 dark:text-violet-400 hover:opacity-80'
                }`}
              >
                Admin
              </button>
            )}
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="shrink-0">
            {isSignedInVerified ? (
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                {userRecord?.displayName?.split(' ')[0] || 'Account'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-violet-700 hover:bg-violet-600 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile Quick Nav Row */}
        <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-zinc-600 dark:text-zinc-400">
          {(
            [
              ['finder', 'Size Finder'],
              ['brands', 'Brands'],
              ['compare', 'Compare'],
              ['measure', 'Measure'],
              ['dashboard', 'Dashboard'],
            ] as [AppView, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => navigate(id)}
              className={`whitespace-nowrap shrink-0 py-1 ${
                view === id ? 'text-violet-700 dark:text-violet-400 font-semibold' : ''
              }`}
            >
              {label}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className={`whitespace-nowrap shrink-0 py-1 text-violet-700 dark:text-violet-400 ${
                view === 'admin' ? 'font-semibold' : ''
              }`}
            >
              Admin
            </button>
          )}
        </div>
      </header>

      {/* Email Verification Notice if signed in via Email/Password before verification */}
      {firebaseUser && !firebaseUser.emailVerified && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 px-4 py-2.5 text-center text-xs text-amber-900 dark:text-amber-200">
          Verify your email ({firebaseUser.email}) to unlock cloud saving, or continue using Demo Mode locally.
        </div>
      )}

      {asyncError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between">
            <span>{asyncError}</span>
            <button type="button" onClick={() => setAsyncError(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {!authReady ? (
          <div className="py-24 text-center text-sm text-zinc-500">Loading FITMATCH workspace...</div>
        ) : view === 'home' ? (
          <LandingPage
            brands={allBrands}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onStartProfile={() => navigate('measure')}
            onExploreBrands={() => navigate('brands')}
            onOpenCompare={() => navigate('compare')}
            onSelectBrand={(brandId) => {
              setFinderBrandId(brandId);
              navigate('finder');
            }}
          />
        ) : view === 'measure' ? (
          <MeasurementStudio
            activeProfile={activeProfile}
            profiles={profiles}
            isSignedIn={isSignedInVerified}
            onSelectProfile={(id) => setActiveProfileId(id)}
            onSaveProfile={handleSaveProfile}
            onOpenSizeFinder={() => navigate('finder')}
          />
        ) : view === 'finder' ? (
          <SizeFinderView
            brands={allBrands}
            charts={allCharts}
            activeProfile={activeProfile}
            initialBrandId={finderBrandId}
            onTrackBrandView={handleTrackBrandView}
            onLogRecommendation={handleLogRecommendation}
            onGoToMeasure={() => navigate('measure')}
          />
        ) : view === 'compare' ? (
          <CompareDashboard
            brands={allBrands}
            charts={allCharts}
            activeProfile={activeProfile}
            onSaveComparison={handleSaveComparison}
            onSelectBrandInFinder={(brandId) => {
              setFinderBrandId(brandId);
              navigate('finder');
            }}
          />
        ) : view === 'brands' ? (
          <BrandDirectoryView
            brands={allBrands}
            charts={allCharts}
            onCheckSize={(brandId) => {
              setFinderBrandId(brandId);
              navigate('finder');
            }}
          />
        ) : view === 'dashboard' ? (
          <UserDashboard
            isSignedIn={isSignedInVerified}
            isDemoMode={demoMode}
            userRecord={userRecord}
            profiles={profiles}
            activeProfile={activeProfile}
            history={history}
            comparisons={comparisons}
            brands={allBrands}
            charts={allCharts}
            recentlyViewedBrandIds={recentlyViewedBrandIds}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onSelectProfile={(id) => setActiveProfileId(id)}
            onDeleteProfile={handleDeleteProfile}
            onDeleteHistoryEntry={async (entryId) => {
              if (isSignedInVerified && firebaseUser) {
                await deleteHistoryEntry(firebaseUser.uid, entryId);
              }
              setHistory((prev) => prev.filter((h) => h.id !== entryId));
            }}
            onDeleteComparison={async (cmpId) => {
              if (isSignedInVerified && firebaseUser) {
                await deleteComparison(firebaseUser.uid, cmpId);
              }
              setComparisons((prev) => prev.filter((c) => c.id !== cmpId));
            }}
            onUpdateSettings={async (updates) => {
              if (isSignedInVerified && firebaseUser) {
                await updateUserPreferences(firebaseUser.uid, updates);
                setUserRecord((prev) => (prev ? { ...prev, ...updates } : prev));
              } else {
                setUserRecord((prev) =>
                  prev
                    ? { ...prev, ...updates }
                    : {
                        uid: 'demo-guest',
                        displayName: updates.displayName,
                        preferredUnit: updates.preferredUnit,
                        preferredFit: updates.preferredFit,
                      }
                );
              }
            }}
            onDeleteAllData={async () => {
              if (isSignedInVerified && firebaseUser) {
                await deleteAllUserData(firebaseUser.uid);
                await signOut(auth);
              }
              try {
                localStorage.removeItem('fitmatch_demo_profiles');
              } catch {
                // Ignore
              }
              setProfiles([DEMO_DEFAULT_PROFILE]);
              setActiveProfileId(DEMO_DEFAULT_PROFILE.id);
              setHistory([]);
              setComparisons([]);
              navigate('home');
            }}
            onLogout={async () => {
              await signOut(auth);
              navigate('home');
            }}
            onOpenAuth={() => setAuthModalOpen(true)}
            onGoToMeasure={() => navigate('measure')}
            onSelectBrandInFinder={(brandId) => {
              setFinderBrandId(brandId);
              navigate('finder');
            }}
          />
        ) : view === 'admin' && isAdmin ? (
          <AdminDashboard
            brands={allBrands}
            charts={allCharts}
            onUpsertBrand={async (brand) => {
              await upsertBrandAdmin(brand);
              setCustomBrands(await fetchCustomBrands());
            }}
            onDeleteBrand={async (brandId) => {
              await deleteBrandAdmin(brandId);
              setCustomBrands(await fetchCustomBrands());
            }}
            onUpsertSizeChart={async (chart) => {
              await upsertSizeChartAdmin(chart);
              setCustomCharts(await fetchCustomSizeCharts());
            }}
            onDeleteSizeChart={async (chartId) => {
              await deleteSizeChartAdmin(chartId);
              setCustomCharts(await fetchCustomSizeCharts());
            }}
          />
        ) : (
          <LandingPage
            brands={allBrands}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onStartProfile={() => navigate('measure')}
            onExploreBrands={() => navigate('brands')}
            onOpenCompare={() => navigate('compare')}
            onSelectBrand={(brandId) => {
              setFinderBrandId(brandId);
              navigate('finder');
            }}
          />
        )}
      </main>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onDemoMode={() => {
          setDemoMode(true);
          navigate('measure');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FitmatchShell />
    </ErrorBoundary>
  );
}
