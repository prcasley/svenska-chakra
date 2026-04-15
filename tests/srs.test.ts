import { describe, it, expect } from 'vitest';
import { createCard, reviewCard, getDueCards, getMasteryLevel } from '../src/lib/srs';

describe('SRS - SM-2 algorithm', () => {
  it('creates a card with correct defaults', () => {
    const card = createCard('test_phrase');
    expect(card.phraseId).toBe('test_phrase');
    expect(card.repetition).toBe(0);
    expect(card.easeFactor).toBe(2.5);
    expect(card.interval).toBe(0);
    expect(card.nextReview).toBeLessThanOrEqual(Date.now() + 1000);
  });

  it('intervals: first pass → 1 day', () => {
    const card = createCard('p1');
    const updated = reviewCard(card, 4);
    expect(updated.repetition).toBe(1);
    expect(updated.interval).toBe(1);
  });

  it('intervals: second pass → 6 days', () => {
    let card = createCard('p1');
    card = reviewCard(card, 4);
    card = reviewCard(card, 4);
    expect(card.interval).toBe(6);
  });

  it('intervals: third pass uses easeFactor multiplier', () => {
    let card = createCard('p1');
    card = reviewCard(card, 5); // rep 1, interval 1
    card = reviewCard(card, 5); // rep 2, interval 6
    const ef = card.easeFactor;
    card = reviewCard(card, 5); // rep 3, interval = round(6 * ef)
    expect(card.interval).toBe(Math.round(6 * ef));
  });

  it('fail resets repetition and interval to 1', () => {
    let card = createCard('p1');
    card = reviewCard(card, 5);
    card = reviewCard(card, 5);
    expect(card.repetition).toBe(2);
    card = reviewCard(card, 1); // fail
    expect(card.repetition).toBe(0);
    expect(card.interval).toBe(1);
  });

  it('ease factor decreases on low quality', () => {
    const card = createCard('p1');
    const afterBad = reviewCard(card, 0);
    expect(afterBad.easeFactor).toBeLessThan(2.5);
    expect(afterBad.easeFactor).toBeGreaterThanOrEqual(1.3);
  });

  it('ease factor never drops below 1.3', () => {
    let card = createCard('p1');
    for (let i = 0; i < 20; i++) {
      card = reviewCard(card, 0);
    }
    expect(card.easeFactor).toBeGreaterThanOrEqual(1.3);
  });

  it('ease factor increases on perfect quality', () => {
    const card = createCard('p1');
    const initial = card.easeFactor;
    const perfect = reviewCard(card, 5);
    expect(perfect.easeFactor).toBeGreaterThan(initial);
  });

  it('getDueCards returns only cards due now', () => {
    const past = Date.now() - 1000;
    const future = Date.now() + 100_000;
    const cards = {
      due: { phraseId: 'due', repetition: 1, easeFactor: 2.5, interval: 1, nextReview: past },
      notDue: { phraseId: 'nd', repetition: 1, easeFactor: 2.5, interval: 5, nextReview: future },
    };
    const due = getDueCards(cards);
    expect(due.length).toBe(1);
    expect(due[0].phraseId).toBe('due');
  });

  it('mastery levels are assigned correctly', () => {
    let card = createCard('p');
    expect(getMasteryLevel(card)).toBe('new');
    card = { ...card, repetition: 1, interval: 3 };
    expect(getMasteryLevel(card)).toBe('learning');
    card = { ...card, interval: 14 };
    expect(getMasteryLevel(card)).toBe('reviewing');
    card = { ...card, interval: 30 };
    expect(getMasteryLevel(card)).toBe('mastered');
  });
});
