import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import * as fc from 'fast-check';
import StatCard from './StatCard.jsx';

// Arbitrary for non-empty, non-whitespace-only strings
const nonBlankString = fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0);

// ─── Property 7: StatCard merender semua field yang diperlukan ────────────────
// Validates: Requirements 6.1, 6.2
describe('Property 7: StatCard merender semua field yang diperlukan', () => {
  it('semua field (label, value, unit, icon) tampil di DOM', () => {
    fc.assert(
      fc.property(
        nonBlankString,
        fc.oneof(nonBlankString, fc.integer()),
        nonBlankString,
        nonBlankString,
        (label, value, unit, icon) => {
          const { container, unmount } = render(
            <StatCard label={label} value={value} unit={unit} icon={icon} />
          );

          const text = container.textContent ?? '';

          // All four fields must be present in the rendered output
          expect(text).toContain(String(label));
          expect(text).toContain(String(value));
          expect(text).toContain(String(unit));
          expect(text).toContain(String(icon));

          unmount();
        }
      ),
      { numRuns: 100 }
    );
  });
});
