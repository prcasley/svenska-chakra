import { describe, it, expect } from 'vitest';
import { allPhrases, getPhrasesByCategory, getPhraseById } from '../src/data/phrases/index';
import { allContexts } from '../src/data/contexts/index';
import { Phrase } from '../src/types';

const VALID_CATEGORIES = ['greetings','numbers','time','food','directions','shopping','emergencies','grammar'] as const;
const VALID_CONTEXTS = ['gaming','dating','directions','restaurant','shopping','emergencies'] as const;
const VALID_DIFFICULTIES = [1,2,3,4,5] as const;

// Minimum counts per file
const MINIMUMS: Record<string, number> = {
  greetings: 25,
  numbers: 30,
  time: 30,
  food: 40,
  directions: 35,
  shopping: 25,
  emergencies: 20,
  grammar: 15,
};

const CONTEXT_MINIMUMS: Record<string, number> = {
  gaming: 40,
  dating: 40,
  directions: 35,
  restaurant: 40,
  shopping: 25,
  emergencies: 20,
};

describe('phrases - schema validation', () => {
  it('all phrases have required fields', () => {
    const errors: string[] = [];
    for (const phrase of allPhrases) {
      if (!phrase.id) errors.push(`Missing id: ${JSON.stringify(phrase)}`);
      if (!phrase.sv || typeof phrase.sv !== 'string' || phrase.sv.trim() === '') {
        errors.push(`Missing/empty sv in: ${phrase.id}`);
      }
      if (!phrase.en || typeof phrase.en !== 'string' || phrase.en.trim() === '') {
        errors.push(`Missing/empty en in: ${phrase.id}`);
      }
      if (!VALID_CATEGORIES.includes(phrase.category as any)) {
        errors.push(`Invalid category '${phrase.category}' in: ${phrase.id}`);
      }
      if (!VALID_DIFFICULTIES.includes(phrase.difficulty as any)) {
        errors.push(`Invalid difficulty '${phrase.difficulty}' in: ${phrase.id}`);
      }
      if (!phrase.source || phrase.source.trim() === '') {
        errors.push(`Missing source in: ${phrase.id}`);
      }
      if (typeof phrase.verified !== 'boolean') {
        errors.push(`Missing verified field in: ${phrase.id}`);
      }
      if (!Array.isArray(phrase.tags)) {
        errors.push(`tags must be array in: ${phrase.id}`);
      }
    }
    if (errors.length > 0) {
      console.error('Schema errors:', errors.slice(0, 20));
    }
    expect(errors).toHaveLength(0);
  });

  it('all phrase IDs are unique', () => {
    const ids = allPhrases.map(p => p.id);
    const unique = new Set(ids);
    if (ids.length !== unique.size) {
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      console.error('Duplicate IDs:', dupes);
    }
    expect(ids.length).toBe(unique.size);
  });

  it('context tags are valid', () => {
    const errors: string[] = [];
    for (const phrase of allPhrases) {
      if (phrase.context) {
        for (const ctx of phrase.context) {
          if (!VALID_CONTEXTS.includes(ctx as any)) {
            errors.push(`Invalid context '${ctx}' in: ${phrase.id}`);
          }
        }
      }
    }
    expect(errors).toHaveLength(0);
  });
});

describe('phrases - minimum counts per category', () => {
  for (const [category, minimum] of Object.entries(MINIMUMS)) {
    it(`${category} has at least ${minimum} phrases`, () => {
      const phrases = getPhrasesByCategory(category as any);
      if (phrases.length < minimum) {
        console.error(`${category}: has ${phrases.length}, needs ${minimum}`);
      }
      expect(phrases.length).toBeGreaterThanOrEqual(minimum);
    });
  }
});

describe('contexts - minimum counts', () => {
  for (const [ctxId, minimum] of Object.entries(CONTEXT_MINIMUMS)) {
    it(`${ctxId} context has at least ${minimum} phrases`, () => {
      const ctx = allContexts.find(c => c.id === ctxId);
      expect(ctx).toBeDefined();
      if (ctx && ctx.phrases.length < minimum) {
        console.error(`${ctxId} context: has ${ctx.phrases.length}, needs ${minimum}`);
      }
      expect(ctx?.phrases.length ?? 0).toBeGreaterThanOrEqual(minimum);
    });
  }
});

describe('phrases - utility functions', () => {
  it('getPhraseById returns the correct phrase', () => {
    if (allPhrases.length === 0) return; // skip if no phrases loaded
    const first = allPhrases[0];
    const found = getPhraseById(first.id);
    expect(found).toBeDefined();
    expect(found?.id).toBe(first.id);
  });

  it('getPhrasesByCategory returns only matching phrases', () => {
    const greetings = getPhrasesByCategory('greetings');
    expect(greetings.every(p => p.category === 'greetings')).toBe(true);
  });
});

describe('content audit report', () => {
  it('logs counts per file vs minimums', () => {
    console.log('\n=== CONTENT AUDIT ===');
    let allPassed = true;
    for (const [category, minimum] of Object.entries(MINIMUMS)) {
      const count = getPhrasesByCategory(category as any).length;
      const status = count >= minimum ? '✓' : '✗ BELOW MINIMUM';
      console.log(`  ${category}: ${count}/${minimum} ${status}`);
      if (count < minimum) allPassed = false;
    }
    for (const ctx of allContexts) {
      const minimum = CONTEXT_MINIMUMS[ctx.id] ?? 0;
      const count = ctx.phrases.length;
      const status = count >= minimum ? '✓' : '✗ BELOW MINIMUM';
      console.log(`  [context] ${ctx.id}: ${count}/${minimum} ${status}`);
      if (count < minimum) allPassed = false;
    }
    const verifiedCount = allPhrases.filter(p => p.verified).length;
    const unverifiedCount = allPhrases.filter(p => !p.verified).length;
    console.log(`\n  Total phrases: ${allPhrases.length}`);
    console.log(`  Verified: ${verifiedCount}`);
    console.log(`  Unverified (needs native review): ${unverifiedCount}`);
    console.log('===================\n');
    expect(allPassed).toBe(true);
  });
});
