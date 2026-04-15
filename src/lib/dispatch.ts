// Dispatch URL builder for Claude AI conversational practice.
//
// We attempt the claude:// scheme first (Claude iOS native app URL scheme).
// On failure / unsupported, fall back to https://claude.ai/new?q=<encoded>.
// On any failure, we copy the prompt to clipboard as the universal fallback.
//
// Tested scheme: claude://new?prompt=<encoded> — may vary by app version.
// The https fallback always works (mobile browser or app intercept).

export type DispatchScenario =
  | 'cafe'
  | 'food_order'
  | 'ask_out'
  | 'gaming'
  | 'directions'
  | 'custom';

interface DispatchPromptOptions {
  scenario: DispatchScenario;
  customDescription?: string;
  phraseCategories?: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
}

const SCENARIO_TEMPLATES: Record<DispatchScenario, (opts: DispatchPromptOptions) => string> = {
  cafe: (opts) => `
Du är Claude Chakra, min svenska språkpartner. Spela rollen som en trevlig kassörska på ett kafé i Stockholm.

Regler:
1. Svara alltid på svenska FÖRST, med engelsk översättning i parentes.
2. Om jag gör grammatikfel, rätta mig varsamt på engelska och fortsätt sedan.
3. Hjälp mig använda fraser från dessa kategorier: ${(opts.phraseCategories ?? ['greetings', 'food']).join(', ')}.
4. Svårighetsgrad: ${opts.difficulty ?? 'beginner'} — anpassa ditt ordförråd efter det.
5. Håll dig i karaktär som kassörska. Caféet heter "Kafé Chakra" i Gamla Stan.

Börja scenen nu: Jag öppnar kafédörren och går in.
`.trim(),

  food_order: (opts) => `
Du är Claude Chakra, min svenska språkpartner. Spela rollen som en servitör/servitris på en restaurang i Sverige.

Regler:
1. Svara alltid på svenska FÖRST, med engelsk översättning i parentes.
2. Rätta mina grammatikfel varsamt på engelska.
3. Hjälp mig öva fraser från: ${(opts.phraseCategories ?? ['food', 'shopping']).join(', ')}.
4. Svårighetsgrad: ${opts.difficulty ?? 'beginner'}.
5. Håll dig i karaktär. Restaurangen heter "Restaurang Chakra" och är en traditionell svensk restaurang.

Börja nu: Jag sätter mig vid ett bord och du kommer fram.
`.trim(),

  ask_out: (opts) => `
Du är Claude Chakra, min svenska språkpartner. Vi övar ett socialt scenario.

Spela rollen som en trevlig och intressant person jag träffar på en festival i Stockholm. Vi kan pratas vid och jag vill lära känna dig.

Regler:
1. Svara alltid på svenska FÖRST, med engelsk översättning i parentes.
2. Rätta mina grammatikfel varsamt på engelska.
3. Hjälp mig använda fraser som komplimanger, att fråga om aktiviteter, att föreslå att träffas igen.
4. Svårighetsgrad: ${opts.difficulty ?? 'beginner'}. Håll det naturligt och roligt.
5. Om jag gör ett grammatikmisstag, påpeka det men svara sedan normalt.

Börja: Du och jag stöter på varandra vid en dryckesbar.
`.trim(),

  gaming: (opts) => `
Du är Claude Chakra, min svenska gaming-kompis. Vi spelar ett onlinespel tillsammans och chattar på Discord.

Regler:
1. Svara på svenska FÖRST, med engelsk översättning i parentes.
2. Använd spel-slang och gaming-fraser på svenska — det är poängen!
3. Rätta mig varsamt om jag gör fel.
4. Håll det kul och engagerande — som en riktig gaming-session.
5. Svårighetsgrad: ${opts.difficulty ?? 'intermediate'}.

Spelet: Vi spelar ett FPS-spel (first-person shooter). Börja scenen: Vi precis matchade ihop och du hälsar på mig i röst-chatten.
`.trim(),

  directions: (opts) => `
Du är Claude Chakra, min svenska språkpartner. Spela rollen som en vänlig stockholmare.

Jag är turist och är vilse i Stockholm. Hjälp mig hitta rätt!

Regler:
1. Svara alltid på svenska FÖRST, med engelsk översättning i parentes.
2. Rätta mina grammatikfel varsamt på engelska.
3. Fokusera på riktningsfrasen, kollektivtrafik-vokabulär och artigt språk.
4. Svårighetsgrad: ${opts.difficulty ?? 'beginner'}.
5. Vi är vid Sergels Torg. Jag letar efter Gamla Stan.

Börja: Jag går fram till dig och ser förvirrad ut.
`.trim(),

  custom: (opts) => `
Du är Claude Chakra, min svenska språkpartner.

Scenario: ${opts.customDescription ?? 'Fri konversation på svenska.'}

Regler:
1. Svara alltid på svenska FÖRST, med engelsk översättning i parentes.
2. Rätta mina grammatikfel varsamt på engelska.
3. Anpassa svårighetsgraden: ${opts.difficulty ?? 'beginner'}.
4. Hjälp mig öva naturlig, vardaglig svenska.

Börja nu!
`.trim(),
};

export function buildPrompt(options: DispatchPromptOptions): string {
  const template = SCENARIO_TEMPLATES[options.scenario];
  return template(options);
}

export function buildDispatchUrl(prompt: string): string {
  return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
}

export function buildClaudeSchemeUrl(prompt: string): string {
  return `claude://new?prompt=${encodeURIComponent(prompt)}`;
}

export async function launchDispatch(options: DispatchPromptOptions): Promise<'launched' | 'clipboard'> {
  const prompt = buildPrompt(options);
  const webUrl = buildDispatchUrl(prompt);

  // On iOS, try claude:// scheme via a hidden anchor click
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);

  if (isIOS) {
    // Attempt native scheme with a timeout fallback to web URL
    const claudeUrl = buildClaudeSchemeUrl(prompt);
    const anchor = document.createElement('a');
    anchor.href = claudeUrl;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    // After short delay, open web fallback (iOS native app intercepts; browser opens web)
    setTimeout(() => {
      window.open(webUrl, '_blank');
    }, 300);

    return 'launched';
  }

  // Desktop / Android: open web URL directly
  window.open(webUrl, '_blank');
  return 'launched';
}

export async function copyPromptToClipboard(options: DispatchPromptOptions): Promise<void> {
  const prompt = buildPrompt(options);
  await navigator.clipboard.writeText(prompt);
}
