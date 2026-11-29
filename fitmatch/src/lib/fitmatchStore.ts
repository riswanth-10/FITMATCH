import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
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
} from '../types/sizing';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `id-${Date.now()}`;
}

function sanitizeMeasurements(m: BodyMeasurements): BodyMeasurements {
  const allowed: (keyof BodyMeasurements)[] = [
    'heightCm',
    'weightKg',
    'chestCm',
    'waistCm',
    'hipCm',
    'shoulderCm',
    'neckCm',
    'sleeveCm',
    'inseamCm',
    'thighCm',
  ];
  const clean: BodyMeasurements = {};
  for (const key of allowed) {
    const val = m[key];
    if (typeof val === 'number' && !Number.isNaN(val) && val > 0) {
      clean[key] = Math.round(val * 10) / 10;
    }
  }
  return clean;
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function ensureUserProfile(params: {
  uid: string;
  displayName: string;
  email?: string | null;
}): Promise<UserProfileRecord> {
  const { uid, displayName, email } = params;
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        email: data.email,
        preferredUnit: data.preferredUnit || 'cm',
        preferredFit: data.preferredFit || 'regular',
        activeProfileId: data.activeProfileId,
        recentlyViewedBrands: data.recentlyViewedBrands || [],
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    }

    const safeName = (displayName || 'FITMATCH Member').trim().slice(0, 80) || 'FITMATCH Member';
    const payload: Record<string, unknown> = {
      uid,
      displayName: safeName,
      preferredUnit: 'cm',
      preferredFit: 'regular',
      recentlyViewedBrands: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (email) {
      payload.email = email.slice(0, 160);
    }
    await setDoc(userRef, payload);

    return {
      uid,
      displayName: safeName,
      email: email || undefined,
      preferredUnit: 'cm',
      preferredFit: 'regular',
      recentlyViewedBrands: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  updates: Partial<Pick<UserProfileRecord, 'displayName' | 'preferredUnit' | 'preferredFit' | 'activeProfileId' | 'recentlyViewedBrands'>>
): Promise<void> {
  const path = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };

  if (updates.displayName !== undefined) {
    payload.displayName = updates.displayName.trim().slice(0, 80) || 'FITMATCH Member';
  }
  if (updates.preferredUnit !== undefined) {
    payload.preferredUnit = updates.preferredUnit;
  }
  if (updates.preferredFit !== undefined) {
    payload.preferredFit = updates.preferredFit;
  }
  if (updates.activeProfileId !== undefined) {
    payload.activeProfileId = sanitizeId(updates.activeProfileId);
  }
  if (updates.recentlyViewedBrands !== undefined) {
    payload.recentlyViewedBrands = updates.recentlyViewedBrands.slice(0, 10).map((b) => b.slice(0, 128));
  }

  try {
    await updateDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserMeasurementProfiles(uid: string): Promise<MeasurementProfile[]> {
  const path = `users/${uid}/profiles`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        userId: data.userId,
        label: data.label,
        gender: data.gender,
        unit: data.unit,
        fitPreference: data.fitPreference,
        source: data.source,
        measurements: data.measurements || {},
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveMeasurementProfile(params: {
  uid: string;
  profileId?: string;
  label: string;
  gender: Gender;
  unit: MeasurementUnit;
  fitPreference: FitPreference;
  source: MeasurementSource;
  measurements: BodyMeasurements;
  isNew?: boolean;
}): Promise<MeasurementProfile> {
  const { uid, label, gender, unit, fitPreference, source, measurements, isNew } = params;
  const profileId = sanitizeId(params.profileId || `prof-${Date.now()}`);
  const safeLabel = (label || 'Primary Profile').trim().slice(0, 60) || 'Primary Profile';
  const cleanMeasurements = sanitizeMeasurements(measurements);
  if (Object.keys(cleanMeasurements).length === 0) {
    throw new Error('At least one valid measurement is required.');
  }

  const profilePath = `users/${uid}/profiles/${profileId}`;
  const profileRef = doc(db, profilePath);
  const historyId = sanitizeId(`hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const historyRef = doc(db, `users/${uid}/measurementHistory/${historyId}`);

  try {
    const existingSnap = isNew ? null : await getDoc(profileRef);
    const batch = writeBatch(db);

    if (existingSnap && existingSnap.exists()) {
      batch.update(profileRef, {
        label: safeLabel,
        gender,
        unit,
        fitPreference,
        source,
        measurements: cleanMeasurements,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(profileRef, {
        id: profileId,
        userId: uid,
        label: safeLabel,
        gender,
        unit,
        fitPreference,
        source,
        measurements: cleanMeasurements,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(historyRef, {
      id: historyId,
      userId: uid,
      profileId,
      profileLabel: safeLabel,
      gender,
      source,
      measurements: cleanMeasurements,
      createdAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      id: profileId,
      userId: uid,
      label: safeLabel,
      gender,
      unit,
      fitPreference,
      source,
      measurements: cleanMeasurements,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function deleteMeasurementProfile(uid: string, profileId: string): Promise<void> {
  const path = `users/${uid}/profiles/${profileId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchMeasurementHistory(uid: string): Promise<MeasurementHistoryEntry[]> {
  const path = `users/${uid}/measurementHistory`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        userId: data.userId,
        profileId: data.profileId,
        profileLabel: data.profileLabel,
        gender: data.gender,
        source: data.source,
        measurements: data.measurements || {},
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteHistoryEntry(uid: string, entryId: string): Promise<void> {
  const path = `users/${uid}/measurementHistory/${entryId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSavedComparisons(uid: string): Promise<SavedComparison[]> {
  const path = `users/${uid}/comparisons`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        userId: data.userId,
        title: data.title,
        profileId: data.profileId,
        category: data.category,
        gender: data.gender,
        fitPreference: data.fitPreference,
        brandIds: data.brandIds || [],
        resultsSummary: data.resultsSummary || [],
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveComparison(params: {
  uid: string;
  title: string;
  profileId: string;
  category: ClothingCategory;
  gender: Gender;
  fitPreference: FitPreference;
  brandIds: string[];
  resultsSummary: SavedComparison['resultsSummary'];
}): Promise<SavedComparison> {
  const id = sanitizeId(`cmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${params.uid}/comparisons/${id}`;
  const safeTitle = params.title.trim().slice(0, 100) || `${params.category} Brand Comparison`;
  const brandIds = params.brandIds.slice(0, 15).map((b) => sanitizeId(b));
  const summary = (params.resultsSummary || []).slice(0, 15);

  try {
    await setDoc(doc(db, path), {
      id,
      userId: params.uid,
      title: safeTitle,
      profileId: sanitizeId(params.profileId || 'default'),
      category: params.category,
      gender: params.gender,
      fitPreference: params.fitPreference,
      brandIds,
      resultsSummary: summary,
      createdAt: serverTimestamp(),
    });
    return {
      id,
      userId: params.uid,
      title: safeTitle,
      profileId: params.profileId,
      category: params.category,
      gender: params.gender,
      fitPreference: params.fitPreference,
      brandIds,
      resultsSummary: summary,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteComparison(uid: string, comparisonId: string): Promise<void> {
  const path = `users/${uid}/comparisons/${comparisonId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllUserData(uid: string): Promise<void> {
  const subcollections = ['profiles', 'measurementHistory', 'comparisons'];
  for (const sub of subcollections) {
    const path = `users/${uid}/${sub}`;
    try {
      const q = query(collection(db, path), where('userId', '==', uid));
      const snap = await getDocs(q);
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
  try {
    await deleteDoc(doc(db, `users/${uid}`));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

export async function fetchCustomBrands(): Promise<Brand[]> {
  try {
    const snap = await getDocs(collection(db, 'brands'));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        name: data.name,
        country: data.country,
        market: data.market,
        sizingRegion: data.sizingRegion,
        websiteUrl: data.websiteUrl,
        logoUrl: data.logoUrl,
        accentHex: data.accentHex || '#6D28D9',
        monogram: (data.name || 'FM').slice(0, 2).toUpperCase(),
        categories: data.categories || [],
        verified: Boolean(data.verified),
        verificationDate: data.verificationDate,
        sourceUrl: data.sourceUrl,
        isCustom: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'brands');
  }
}

export async function fetchCustomSizeCharts(): Promise<SizeChart[]> {
  try {
    const snap = await getDocs(collection(db, 'sizeCharts'));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        brandId: data.brandId,
        brandName: data.brandName,
        category: data.category,
        gender: data.gender,
        productLine: data.productLine,
        unit: data.unit,
        sourceUrl: data.sourceUrl,
        verificationDate: data.verificationDate,
        verified: Boolean(data.verified),
        rows: data.rows || [],
        isCustom: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'sizeCharts');
  }
}

export async function upsertBrandAdmin(brand: Brand): Promise<void> {
  const brandId = sanitizeId(brand.id);
  const path = `brands/${brandId}`;
  const ref = doc(db, path);
  try {
    const snap = await getDoc(ref);
    const payload = {
      id: brandId,
      name: brand.name.trim().slice(0, 80),
      country: brand.country.trim().slice(0, 60),
      market: brand.market,
      sizingRegion: brand.sizingRegion,
      websiteUrl: brand.websiteUrl.trim().slice(0, 300),
      logoUrl: (brand.logoUrl || '').trim().slice(0, 500),
      accentHex: /^#[0-9a-fA-F]{6}$/.test(brand.accentHex) ? brand.accentHex : '#6D28D9',
      categories: brand.categories.slice(0, 15),
      verified: Boolean(brand.verified),
      verificationDate: brand.verificationDate.slice(0, 40),
      sourceUrl: brand.sourceUrl.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBrandAdmin(brandId: string): Promise<void> {
  const path = `brands/${brandId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertSizeChartAdmin(chart: SizeChart): Promise<void> {
  const chartId = sanitizeId(chart.id);
  const path = `sizeCharts/${chartId}`;
  const ref = doc(db, path);
  try {
    const snap = await getDoc(ref);
    const payload = {
      id: chartId,
      brandId: sanitizeId(chart.brandId),
      brandName: chart.brandName.trim().slice(0, 80),
      category: chart.category,
      gender: chart.gender,
      productLine: chart.productLine.trim().slice(0, 100),
      unit: chart.unit,
      sourceUrl: chart.sourceUrl.trim().slice(0, 300),
      verificationDate: chart.verificationDate.slice(0, 40),
      verified: Boolean(chart.verified),
      rows: chart.rows.slice(0, 25),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSizeChartAdmin(chartId: string): Promise<void> {
  const path = `sizeCharts/${chartId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function logRecommendationUsage(params: {
  brandId: string;
  category: ClothingCategory;
  gender: Gender;
  recommendedSize: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const id = sanitizeId(`log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `usageLogs/${id}`;
  try {
    await setDoc(doc(db, path), {
      id,
      userId: user.uid,
      brandId: sanitizeId(params.brandId),
      category: params.category,
      gender: params.gender,
      recommendedSize: params.recommendedSize.slice(0, 24),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking analytics write
  }
}

export async function fetchAllUsersAdmin(): Promise<UserProfileRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        email: data.email,
        preferredUnit: data.preferredUnit || 'cm',
        preferredFit: data.preferredFit || 'regular',
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchUsageLogsAdmin(): Promise<
  Array<{ id: string; brandId: string; category: string; gender: string; recommendedSize: string; createdAt: string }>
> {
  try {
    const snap = await getDocs(query(collection(db, 'usageLogs'), orderBy('createdAt', 'desc'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        brandId: data.brandId,
        category: data.category,
        gender: data.gender,
        recommendedSize: data.recommendedSize,
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'usageLogs');
  }
}
