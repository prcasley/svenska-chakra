import { ContextScenario, ContextTag } from '../../types';
import { gamingContext } from './gaming';
import { datingContext } from './dating';
import { directionsContext } from './directions';
import { restaurantContext } from './restaurant';
import { shoppingContext } from './shopping';
import { emergenciesContext } from './emergencies';

export const allContexts: ContextScenario[] = [
  gamingContext,
  datingContext,
  directionsContext,
  restaurantContext,
  shoppingContext,
  emergenciesContext,
];

export function getContext(id: ContextTag): ContextScenario | undefined {
  return allContexts.find(c => c.id === id);
}

export function getContextPhraseCount(id: ContextTag): number {
  const ctx = getContext(id);
  return ctx?.phrases.length ?? 0;
}
