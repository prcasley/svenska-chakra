import { describe, it, expect } from 'vitest';
import { buildPrompt, buildDispatchUrl, buildClaudeSchemeUrl } from '../src/lib/dispatch';

describe('dispatch - URL building', () => {
  it('buildDispatchUrl produces valid https URL', () => {
    const url = buildDispatchUrl('Hello world');
    expect(url).toContain('https://claude.ai/new?q=');
    expect(url).toContain(encodeURIComponent('Hello world'));
  });

  it('buildClaudeSchemeUrl produces claude:// URL', () => {
    const url = buildClaudeSchemeUrl('Test prompt');
    expect(url).toContain('claude://');
    expect(url).toContain(encodeURIComponent('Test prompt'));
  });

  it('buildDispatchUrl encodes special chars', () => {
    const prompt = 'Hej! Kan du hjälpa mig? Jag övar svenska.';
    const url = buildDispatchUrl(prompt);
    // URL should not contain raw Swedish chars
    expect(url).not.toContain('å');
    expect(url).not.toContain('ä');
    expect(url).not.toContain('ö');
  });
});

describe('dispatch - prompt building', () => {
  it('builds cafe scenario prompt', () => {
    const prompt = buildPrompt({ scenario: 'cafe' });
    expect(prompt.length).toBeGreaterThan(100);
    expect(prompt.toLowerCase()).toContain('svenska');
  });

  it('builds gaming scenario prompt', () => {
    const prompt = buildPrompt({ scenario: 'gaming' });
    expect(prompt.length).toBeGreaterThan(100);
  });

  it('builds custom scenario with description', () => {
    const prompt = buildPrompt({ scenario: 'custom', customDescription: 'At the gym' });
    expect(prompt).toContain('At the gym');
  });

  it('includes phrase categories when provided', () => {
    const prompt = buildPrompt({ scenario: 'cafe', phraseCategories: ['food', 'greetings'] });
    expect(prompt).toContain('food');
    expect(prompt).toContain('greetings');
  });

  it('includes difficulty level when provided', () => {
    const prompt = buildPrompt({ scenario: 'cafe', difficulty: 'advanced' });
    expect(prompt).toContain('advanced');
  });

  it('all scenarios produce non-empty prompts', () => {
    const scenarios = ['cafe', 'food_order', 'ask_out', 'gaming', 'directions', 'custom'] as const;
    for (const s of scenarios) {
      const prompt = buildPrompt({ scenario: s });
      expect(prompt.trim().length).toBeGreaterThan(50);
    }
  });
});
