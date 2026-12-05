import { describe, expect, it } from 'vitest';
import { THEMES, gravityTheme } from '../src/render/renderer';
import { chispaLook, chispaSVG, chispaScene } from '../src/render/mascot';
import { GRAV } from '../src/core/challenge';
import { LEVELS } from '../src/levels';

describe('off Earth: another gravity shows where it happens', () => {
  it('the Moon, Mars, Jupiter and orbit each have their own board', () => {
    const deco = (g: number) => THEMES[gravityTheme(g)!].deco;
    expect(gravityTheme(1)).toBeNull();
    expect(gravityTheme(undefined)).toBeNull();
    expect(deco(GRAV.moon)).toBe('moon');
    expect(deco(0.38)).toBe('mars');
    expect(deco(GRAV.jupiter)).toBe('jupiter');
    expect(deco(0)).toBe('orbit');
  });
  it('every level with another gravity gets one of them', () => {
    for (const lv of LEVELS.filter((l) => l.gravity !== undefined && l.gravity !== 1)) expect(gravityTheme(lv.gravity), lv.id).not.toBeNull();
  });
  it('Chispa wears the space suit only off Earth, and only with the player\'s own look', () => {
    expect(chispaSVG(60)).not.toContain('#eef1f8');
    chispaScene.astro = true;
    try {
      const astro = chispaSVG(60);
      expect(astro).toContain('#eef1f8'); // the white suit
      expect(astro).toContain('r="44"'); // the glass helmet
      expect(chispaSVG(60, 'happy', { ...chispaLook })).not.toContain('#eef1f8'); // the shop's previews stay as chosen
    } finally { chispaScene.astro = false; }
  });
});
