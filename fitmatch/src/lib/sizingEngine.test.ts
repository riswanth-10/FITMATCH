import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_BRANDS, INITIAL_SIZE_CHARTS } from '../data/brandsDataset';
import {
  calculateSizeRecommendation,
  cmToInches,
  inchesToCm,
  kgToLbs,
  lbsToKg,
  validateMeasurementInput,
} from './sizingEngine';

test('unit conversions convert accurately between cm/in and kg/lbs', () => {
  assert.equal(cmToInches(100), 39.4);
  assert.equal(inchesToCm(32), 81.3);
  assert.equal(kgToLbs(70), 154.3);
  assert.equal(lbsToKg(154.3), 70);
});

test('measurement validation rejects out-of-range dimensions and accepts valid inputs', () => {
  assert.equal(validateMeasurementInput('chestCm', 96, 'cm'), null);
  assert.ok(validateMeasurementInput('chestCm', 20, 'cm') !== null);
  assert.equal(validateMeasurementInput('waistCm', 32, 'in'), null);
});

test('universal recommendation differentiates brands accurately for identical body measurements', () => {
  const userMeasurements = { chestCm: 96, waistCm: 82, hipCm: 98, shoulderCm: 45 };
  const nike = INITIAL_BRANDS.find((b) => b.id === 'nike')!;
  const zara = INITIAL_BRANDS.find((b) => b.id === 'zara')!;
  const levis = INITIAL_BRANDS.find((b) => b.id === 'levis')!;

  const nikeRec = calculateSizeRecommendation({
    brand: nike,
    charts: INITIAL_SIZE_CHARTS,
    category: 'T-shirts',
    gender: 'men',
    measurements: userMeasurements,
    fitPreference: 'regular',
  });
  assert.equal(nikeRec.status, 'recommended');
  assert.equal(nikeRec.recommendedSize, 'M');
  assert.ok((nikeRec.fitConfidence ?? 0) >= 80);

  const zaraRec = calculateSizeRecommendation({
    brand: zara,
    charts: INITIAL_SIZE_CHARTS,
    category: 'T-shirts',
    gender: 'men',
    measurements: userMeasurements,
    fitPreference: 'regular',
  });
  assert.equal(zaraRec.status, 'recommended');
  assert.equal(zaraRec.recommendedSize, 'M');

  // With relaxed preference, Zara steps up to L while Levi's Jeans matches 32
  const zaraRelaxed = calculateSizeRecommendation({
    brand: zara,
    charts: INITIAL_SIZE_CHARTS,
    category: 'T-shirts',
    gender: 'men',
    measurements: userMeasurements,
    fitPreference: 'relaxed',
  });
  assert.equal(zaraRelaxed.recommendedSize, 'L');

  const levisRec = calculateSizeRecommendation({
    brand: levis,
    charts: INITIAL_SIZE_CHARTS,
    category: 'Jeans',
    gender: 'men',
    measurements: userMeasurements,
    fitPreference: 'regular',
  });
  assert.equal(levisRec.status, 'recommended');
  assert.equal(levisRec.recommendedSize, '32');
});

test('missing verified chart returns missing_chart instead of fabricating sizes', () => {
  const manyavar = INITIAL_BRANDS.find((b) => b.id === 'manyavar')!;
  const rec = calculateSizeRecommendation({
    brand: manyavar,
    charts: INITIAL_SIZE_CHARTS,
    category: 'Jeans',
    gender: 'men',
    measurements: { waistCm: 82, hipCm: 98 },
    fitPreference: 'regular',
  });
  assert.equal(rec.status, 'missing_chart');
  assert.match(rec.explanation, /Size chart not yet available/i);
});

test('insufficient measurements prompts for required category axis', () => {
  const levis = INITIAL_BRANDS.find((b) => b.id === 'levis')!;
  const rec = calculateSizeRecommendation({
    brand: levis,
    charts: INITIAL_SIZE_CHARTS,
    category: 'Jeans',
    gender: 'men',
    measurements: { chestCm: 96 },
    fitPreference: 'regular',
  });
  assert.equal(rec.status, 'insufficient_measurements');
  assert.ok(rec.missingMeasurements?.includes('waistCm'));
});
