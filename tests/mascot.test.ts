// Chispa's drawing frame must hold the whole bolt (its ink outline goes above y = 0) and every hat,
// or the tip is cut wherever the SVG becomes a picture (postcard, video) or sits in a clipping box.
import { describe, expect, it } from 'vitest';
import { CHISPA_VIEWBOX, chispaSVG } from '../src/render/mascot';

describe("Chispa's drawing frame", () => {
  const [x, y, w, h] = CHISPA_VIEWBOX.split(' ').map(Number);
  it("starts above the bolt's outline and ends below the shadow", () => {
    expect(y).toBeLessThanOrEqual(-4); // bolt outline: stroke 5.5 around y = 0; wizard hat tip at y = -2
    expect(y + h).toBeGreaterThanOrEqual(130);
    expect(x).toBeLessThanOrEqual(0);
    expect(x + w).toBeGreaterThanOrEqual(120);
  });
  it('is the frame every Chispa uses', () => {
    for (const hat of ['none', 'wizard', 'propeller', 'cap']) {
      expect(chispaSVG(100, 'happy', { color: '#ff8c42', hat })).toContain(`viewBox="${CHISPA_VIEWBOX}"`);
    }
  });
});
