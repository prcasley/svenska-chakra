import { Phrase, PhraseCategory } from '../../types';
import { greetings } from './greetings';
import { numbers } from './numbers';
import { timeExpressions } from './time';
import { food } from './food';
import { directions } from './directions';
import { shopping } from './shopping';
import { emergencies } from './emergencies';
import { grammar } from './grammar';

export const allPhrases: Phrase[] = [
  ...greetings,
  ...numbers,
  ...timeExpressions,
  ...food,
  ...directions,
  ...shopping,
  ...emergencies,
  ...grammar,
];

export function getPhrasesByCategory(category: PhraseCategory): Phrase[] {
  return allPhrases.filter(p => p.category === category);
}

export function getPhraseById(id: string): Phrase | undefined {
  return allPhrases.find(p => p.id === id);
}

export function getPhrasesByIds(ids: string[]): Phrase[] {
  return ids.map(id => getPhraseById(id)).filter((p): p is Phrase => p !== undefined);
}

export function getVerifiedPhrases(): Phrase[] {
  return allPhrases.filter(p => p.verified);
}

export function getPhrasesForContext(context: string): Phrase[] {
  return allPhrases.filter(p => p.context?.includes(context as any));
}

export {
  greetings,
  numbers,
  timeExpressions,
  food,
  directions,
  shopping,
  emergencies,
  grammar,
};
