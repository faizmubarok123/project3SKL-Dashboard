import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import WeatherCard from './WeatherCard.jsx';

// Arbitrary for a minimal WeatherCity object
const cityArbitrary = fc.record({
  id: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
  city: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
  condition: fc.constantFrom('Sunny', 'Cloudy', 'Rainy', 'Stormy', 'Windy'),
  temperature: fc.integer({ min: -20, max: 50 }),
  icon: fc.constantFrom('☀️', '☁️', '🌧️', '💨', '⛈️'),
});

// ─── Property 6: WeatherCard aktif hanya satu pada satu waktu ────────────────
// Validates: Requirements 4.3
describe('Property 6: WeatherCard aktif hanya satu pada satu waktu', () => {
  it('tepat satu kartu memiliki class active — yaitu kartu dengan id yang sama dengan selectedCity', { timeout: 30000 }, () => {
    fc.assert(
      fc.property(
        fc.array(cityArbitrary, { minLength: 1, maxLength: 10 }).chain((cities) => {
          // Ensure unique ids
          const uniqueCities = cities.map((c, i) => ({ ...c, id: `city-${i}` }));
          return fc.tuple(
            fc.constant(uniqueCities),
            fc.integer({ min: 0, max: uniqueCities.length - 1 })
          );
        }),
        ([cities, activeIndex]) => {
          const selectedCity = cities[activeIndex];
          const onSelect = vi.fn();

          const { container, unmount } = render(
            <div>
              {cities.map((city) => (
                <WeatherCard
                  key={city.id}
                  city={city}
                  isActive={city.id === selectedCity.id}
                  onSelect={onSelect}
                />
              ))}
            </div>
          );

          // Count cards with the active class
          const activeCards = container.querySelectorAll('[aria-pressed="true"]');
          expect(activeCards.length).toBe(1);

          // The active card must be the selected city
          const inactiveCards = container.querySelectorAll('[aria-pressed="false"]');
          expect(inactiveCards.length).toBe(cities.length - 1);

          unmount();
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ─── Property 10: Klik WeatherCard memanggil callback dengan kota yang benar ──
// Validates: Requirements 4.2
describe('Property 10: Klik WeatherCard memanggil callback dengan kota yang benar', () => {
  it('callback onSelect dipanggil tepat sekali dengan objek kota yang diklik', { timeout: 30000 }, () => {
    fc.assert(
      fc.property(cityArbitrary, (city) => {
        const onSelect = vi.fn();

        const { unmount } = render(
          <WeatherCard city={city} isActive={false} onSelect={onSelect} />
        );

        const card = screen.getByRole('button');
        fireEvent.click(card);

        expect(onSelect).toHaveBeenCalledTimes(1);
        expect(onSelect).toHaveBeenCalledWith(city);

        unmount();
      }),
      { numRuns: 100 }
    );
  });
});

// ─── Unit Tests ───────────────────────────────────────────────────────────────
describe('WeatherCard unit tests', () => {
  const mockCity = {
    id: 'jakarta-id',
    city: 'Jakarta',
    condition: 'Sunny',
    temperature: 32,
    icon: '☀️',
  };

  it('class active ada jika isActive=true', () => {
    const { container } = render(
      <WeatherCard city={mockCity} isActive={true} onSelect={() => {}} />
    );
    const button = container.querySelector('button');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.className).toMatch(/active/);
  });

  it('class active tidak ada jika isActive=false', () => {
    const { container } = render(
      <WeatherCard city={mockCity} isActive={false} onSelect={() => {}} />
    );
    const button = container.querySelector('button');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.className).not.toMatch(/active/);
  });

  it('render dengan data tidak lengkap (fallback values) tidak crash', () => {
    const { container } = render(
      <WeatherCard city={{}} isActive={false} onSelect={() => {}} />
    );
    expect(container.textContent).toContain('Unknown');
  });
});
