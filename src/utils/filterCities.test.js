import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { filterCities } from './filterCities.js';
import { weatherData, CONDITIONS } from '../data/weatherData.js';

// Valid condition values (excluding 'All' for condition-specific tests)
const VALID_CONDITIONS = CONDITIONS.filter((c) => c !== 'All');

// ─── Property 1: Validasi struktur data WeatherCity ───────────────────────────
// Validates: Requirements 1.2
describe('Property 1: Validasi struktur data WeatherCity', () => {
  it('setiap objek di weatherData memiliki semua properti wajib dengan tipe yang benar', () => {
    fc.assert(
      fc.property(fc.constantFrom(...weatherData), (city) => {
        // Required string properties
        expect(typeof city.id).toBe('string');
        expect(city.id.length).toBeGreaterThan(0);

        expect(typeof city.city).toBe('string');
        expect(city.city.length).toBeGreaterThan(0);

        expect(typeof city.country).toBe('string');
        expect(city.country.length).toBeGreaterThan(0);

        expect(typeof city.icon).toBe('string');
        expect(city.icon.length).toBeGreaterThan(0);

        // Required number properties
        expect(typeof city.temperature).toBe('number');
        expect(typeof city.windSpeed).toBe('number');
        expect(typeof city.feelsLike).toBe('number');

        // humidity: 0–100
        expect(typeof city.humidity).toBe('number');
        expect(city.humidity).toBeGreaterThanOrEqual(0);
        expect(city.humidity).toBeLessThanOrEqual(100);

        // uvIndex: 0–11
        expect(typeof city.uvIndex).toBe('number');
        expect(city.uvIndex).toBeGreaterThanOrEqual(0);
        expect(city.uvIndex).toBeLessThanOrEqual(11);

        // condition: one of the 5 valid values
        expect(VALID_CONDITIONS).toContain(city.condition);
      }),
      { numRuns: 25 }
    );
  });
});

// ─── Property 2: Filter nama bersifat case-insensitive substring ──────────────
// Validates: Requirements 5.2
describe('Property 2: Filter nama bersifat case-insensitive substring', () => {
  it('semua hasil mengandung query string (case-insensitive)', () => {
    fc.assert(
      fc.property(fc.string(), (query) => {
        const results = filterCities(weatherData, 'All', query);

        // Every returned city must contain the query (case-insensitive)
        results.forEach((city) => {
          expect(city.city.toLowerCase()).toContain(query.toLowerCase());
        });

        // No city that matches the query should be missing from results
        const expected = weatherData.filter((city) =>
          city.city.toLowerCase().includes(query.toLowerCase())
        );
        expect(results.length).toBe(expected.length);
      }),
      { numRuns: 25 }
    );
  });
});

// ─── Property 3: Filter kondisi bersifat subset ketat ────────────────────────
// Validates: Requirements 5.4
describe('Property 3: Filter kondisi bersifat subset ketat', () => {
  it('semua hasil memiliki kondisi yang sama persis dengan filter aktif', () => {
    fc.assert(
      fc.property(fc.constantFrom(...VALID_CONDITIONS), (condition) => {
        const results = filterCities(weatherData, condition, '');

        results.forEach((city) => {
          expect(city.condition).toBe(condition);
        });
      }),
      { numRuns: 25 }
    );
  });
});

// ─── Property 4: Filter gabungan bersifat konjungtif (AND) ───────────────────
// Validates: Requirements 5.5
describe('Property 4: Filter gabungan bersifat konjungtif (AND)', () => {
  it('setiap hasil memenuhi KEDUA kondisi: nama mengandung query DAN kondisi sesuai filter', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...CONDITIONS),
        fc.string(),
        (condition, query) => {
          const results = filterCities(weatherData, condition, query);

          results.forEach((city) => {
            // Must match name query
            expect(city.city.toLowerCase()).toContain(query.toLowerCase());

            // Must match condition filter (or filter is 'All')
            if (condition !== 'All') {
              expect(city.condition).toBe(condition);
            }
          });
        }
      ),
      { numRuns: 25 }
    );
  });
});

// ─── Property 5: Filter tidak memutasi data asli ─────────────────────────────
// Validates: Requirements 8.4, 8.5
describe('Property 5: Filter tidak memutasi data asli', () => {
  it('weatherData tidak berubah setelah pemanggilan filterCities dengan input apapun', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...CONDITIONS),
        fc.string(),
        (condition, query) => {
          // Snapshot the original data before filtering
          const originalLength = weatherData.length;
          const originalSnapshot = weatherData.map((city) => ({ ...city }));

          filterCities(weatherData, condition, query);

          // Array length must be unchanged
          expect(weatherData.length).toBe(originalLength);

          // Each object must be identical to the snapshot
          weatherData.forEach((city, index) => {
            expect(city).toEqual(originalSnapshot[index]);
          });
        }
      ),
      { numRuns: 25 }
    );
  });
});
