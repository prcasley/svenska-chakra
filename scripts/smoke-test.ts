#!/usr/bin/env tsx
/**
 * Smoke test — verifies content loads and counts are correct.
 * Run with: npx tsx scripts/smoke-test.ts
 */

import { allPhrases, getPhrasesByCategory } from '../src/data/phrases/index';
import { allContexts } from '../src/data/contexts/index';
import { curriculum } from '../src/data/curriculum';

console.log('\n🇸🇪 Svenska Chakra — Smoke Test');
console.log('================================\n');

// Phrase counts
console.log('Phrase file counts vs minimums:');
const categories = ['greetings','numbers','time','food','directions','shopping','emergencies','grammar'] as const;
const mins = { greetings:25, numbers:30, time:30, food:40, directions:35, shopping:25, emergencies:20, grammar:15 };
let allOk = true;

for (const cat of categories) {
  const count = getPhrasesByCategory(cat).length;
  const min = mins[cat];
  const ok = count >= min;
  if (!ok) allOk = false;
  console.log(`  ${ok ? '✓' : '✗'} ${cat.padEnd(15)}: ${count} (min: ${min})`);
}

console.log('\nContext phrase counts vs minimums:');
const ctxMins = { gaming:40, dating:40, directions:35, restaurant:40, shopping:25, emergencies:20 };
for (const ctx of allContexts) {
  const min = ctxMins[ctx.id as keyof typeof ctxMins] ?? 0;
  const ok = ctx.phrases.length >= min;
  if (!ok) allOk = false;
  console.log(`  ${ok ? '✓' : '✗'} ${ctx.id.padEnd(15)}: ${ctx.phrases.length} (min: ${min})`);
}

console.log('\nTotal stats:');
console.log(`  Total phrases: ${allPhrases.length}`);
console.log(`  Verified: ${allPhrases.filter(p => p.verified).length}`);
console.log(`  Unverified: ${allPhrases.filter(p => !p.verified).length}`);
console.log(`  Curriculum days: ${curriculum.length}`);

const uniqueIds = new Set(allPhrases.map(p => p.id));
console.log(`  Unique IDs: ${uniqueIds.size} (duplicates: ${allPhrases.length - uniqueIds.size})`);

console.log(`\n${allOk ? '✅ All checks passed!' : '❌ Some checks failed — see above'}`);
if (!allOk) process.exit(1);
