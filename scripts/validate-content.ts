#!/usr/bin/env tsx
/**
 * Content validation script — run before build.
 * Validates all phrases have required fields, counts meet minimums.
 */

import { allPhrases } from '../src/data/phrases/index';
import { allContexts } from '../src/data/contexts/index';

const MINIMUMS: Record<string, number> = {
  greetings: 25, numbers: 30, time: 30, food: 40,
  directions: 35, shopping: 25, emergencies: 20, grammar: 15,
};

const CONTEXT_MINIMUMS: Record<string, number> = {
  gaming: 40, dating: 40, directions: 35,
  restaurant: 40, shopping: 25, emergencies: 20,
};

let errors: string[] = [];
let warnings: string[] = [];

console.log('🔍 Validating svenska-chakra content...\n');

// Schema validation
for (const phrase of allPhrases) {
  if (!phrase.id) errors.push(`Phrase missing id: ${JSON.stringify(phrase).slice(0, 80)}`);
  if (!phrase.sv?.trim()) errors.push(`Phrase ${phrase.id}: missing Swedish text (sv)`);
  if (!phrase.en?.trim()) errors.push(`Phrase ${phrase.id}: missing English translation (en)`);
  if (!phrase.source?.trim()) errors.push(`Phrase ${phrase.id}: missing source`);
  if (typeof phrase.verified !== 'boolean') errors.push(`Phrase ${phrase.id}: missing verified flag`);
  if (!phrase.ipa && phrase.category === 'greetings') {
    warnings.push(`Phrase ${phrase.id}: greeting without IPA`);
  }
}

// Duplicate ID check
const ids = allPhrases.map(p => p.id);
const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dupes.length > 0) errors.push(`Duplicate phrase IDs: ${dupes.join(', ')}`);

// Count checks - phrases
console.log('📊 Phrase counts per category:');
for (const [category, minimum] of Object.entries(MINIMUMS)) {
  const count = allPhrases.filter(p => p.category === category).length;
  const pass = count >= minimum;
  const icon = pass ? '✅' : '❌';
  console.log(`  ${icon} ${category}: ${count} / ${minimum} required`);
  if (!pass) errors.push(`${category}: only ${count} phrases (minimum: ${minimum})`);
}

// Count checks - contexts
console.log('\n📊 Context phrase counts:');
for (const [ctxId, minimum] of Object.entries(CONTEXT_MINIMUMS)) {
  const ctx = allContexts.find(c => c.id === ctxId);
  const count = ctx?.phrases.length ?? 0;
  const pass = count >= minimum;
  const icon = pass ? '✅' : '❌';
  console.log(`  ${icon} ${ctxId}: ${count} / ${minimum} required`);
  if (!pass) errors.push(`${ctxId} context: only ${count} phrases (minimum: ${minimum})`);
}

// Summary
const verified = allPhrases.filter(p => p.verified).length;
const unverified = allPhrases.filter(p => !p.verified).length;
console.log(`\n📈 Total: ${allPhrases.length} phrases (${verified} verified, ${unverified} unverified)`);

if (warnings.length > 0) {
  console.log('\n⚠️  Warnings:');
  warnings.forEach(w => console.log(`   - ${w}`));
}

if (errors.length > 0) {
  console.error('\n❌ BUILD FAILED — content validation errors:');
  errors.forEach(e => console.error(`   - ${e}`));
  process.exit(1);
}

console.log('\n✅ Content validation passed!\n');
