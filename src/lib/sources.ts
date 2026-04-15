export type VerificationLevel = 'authoritative' | 'high' | 'medium' | 'cross_reference_only';

export interface SourceMeta {
  id: string;
  name: string;
  url: string;
  description: string;
  verificationLevel: VerificationLevel;
}

export const SOURCES: Record<string, SourceMeta> = {
  lexin: {
    id: 'lexin',
    name: 'Lexin Swedish Dictionary',
    url: 'https://lexin.nada.kth.se',
    description: 'Official Swedish lexical database maintained by KTH and Stockholm University. Primary authoritative source.',
    verificationLevel: 'authoritative',
  },
  swedish_institute: {
    id: 'swedish_institute',
    name: 'Swedish Institute (SI)',
    url: 'https://si.se',
    description: 'Official Swedish Institute phrasebooks and language learning materials.',
    verificationLevel: 'authoritative',
  },
  folkets_lexikon: {
    id: 'folkets_lexikon',
    name: 'Folkets Lexikon',
    url: 'https://folkets-lexikon.csc.kth.se',
    description: "People's Dictionary — open-source Swedish-English dictionary by KTH CSC.",
    verificationLevel: 'high',
  },
  wiktionary: {
    id: 'wiktionary',
    name: 'Wiktionary (sv)',
    url: 'https://sv.wiktionary.org',
    description: 'Wiktionary Swedish edition. Used for cross-reference only — not primary source.',
    verificationLevel: 'cross_reference_only',
  },
  berlitz_swedish: {
    id: 'berlitz_swedish',
    name: 'Berlitz Swedish Phrase Book',
    url: 'https://www.berlitz.com',
    description: 'Berlitz published Swedish phrasebook, widely validated.',
    verificationLevel: 'high',
  },
  lonely_planet_swedish: {
    id: 'lonely_planet_swedish',
    name: 'Lonely Planet Swedish Phrasebook',
    url: 'https://www.lonelyplanet.com',
    description: 'Lonely Planet Swedish Phrasebook & Dictionary.',
    verificationLevel: 'high',
  },
  native_review_needed: {
    id: 'native_review_needed',
    name: 'Needs Native Review',
    url: '',
    description: 'This phrase was generated from cross-references but has not been verified by a native speaker or authoritative source. Treat with caution.',
    verificationLevel: 'medium',
  },
};

export function getSourceDisplay(sourceId: string): string {
  const meta = SOURCES[sourceId];
  if (!meta) return sourceId;
  return meta.name;
}
