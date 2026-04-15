import React, { useState } from 'react';
import DispatchLaunch from '../components/DispatchLaunch';
import { loadProgress } from '../lib/storage';
import './routes.css';

interface ScenarioConfig {
  icon: string;
  title: string;
  description: string;
  scenario: 'cafe' | 'food_order' | 'ask_out' | 'gaming' | 'directions' | 'custom';
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
}

const SCENARIOS: ScenarioConfig[] = [
  {
    icon: '☕',
    title: 'Chat in a café',
    description: 'Order coffee, chat with the barista, and practice everyday small talk in a cosy Stockholm kafé.',
    scenario: 'cafe',
    difficulty: 'beginner',
  },
  {
    icon: '🍽️',
    title: 'Order food',
    description: 'Navigate a Swedish restaurant — reading the menu, asking for recommendations, and paying the bill.',
    scenario: 'food_order',
    difficulty: 'beginner',
  },
  {
    icon: '❤️',
    title: 'Ask someone out',
    description: 'Chat with someone interesting at a festival. Use compliments, ask questions, and maybe plan a date.',
    scenario: 'ask_out',
    difficulty: 'intermediate',
  },
  {
    icon: '🎮',
    title: 'Gaming session',
    description: 'Jump into a Swedish gaming Discord. Trash-talk, strategise, and celebrate victories with your squad.',
    scenario: 'gaming',
    difficulty: 'intermediate',
  },
  {
    icon: '🗺️',
    title: 'Get directions',
    description: "You're lost in Stockholm! Ask locals for directions and practise transport vocabulary.",
    scenario: 'directions',
    difficulty: 'beginner',
  },
];

export default function Conversation() {
  const [customText, setCustomText] = useState('');
  const progress = loadProgress();

  // We derive some phrase categories for context hints
  const recentCategories = ['greetings', 'food', 'directions'];

  return (
    <div className="conversation-page">
      <div className="page-header">
        <h1 className="page-title">Talk with Chakra</h1>
        <p className="page-subtitle">Live AI-powered Swedish practice</p>
      </div>

      {/* How it works */}
      <div className="how-it-works">
        <p className="how-it-works-title">How it works</p>
        <p className="how-it-works-text">
          Each scenario opens Claude AI with a pre-filled Swedish practice prompt. Claude plays a
          native-speaking role and corrects your grammar gently in English. Tap a scenario below to
          launch — or copy the prompt to paste into any AI chat.
        </p>
      </div>

      {/* Scenario cards */}
      <div className="conversation-list">
        {SCENARIOS.map((sc) => (
          <div key={sc.scenario} className="scenario-card">
            <div className="scenario-card-header">
              <span className="scenario-card-icon" aria-hidden="true">
                {sc.icon}
              </span>
              <div className="scenario-card-info">
                <div className="scenario-card-title">{sc.title}</div>
                <div className="scenario-card-desc">{sc.description}</div>
              </div>
            </div>
            <DispatchLaunch
              scenario={sc.scenario}
              phraseCategories={recentCategories}
              difficulty={sc.difficulty}
              label={`Start: ${sc.title}`}
            />
          </div>
        ))}

        {/* Custom scenario */}
        <div className="scenario-card">
          <div className="scenario-card-header">
            <span className="scenario-card-icon" aria-hidden="true">✍️</span>
            <div className="scenario-card-info">
              <div className="scenario-card-title">Custom scenario</div>
              <div className="scenario-card-desc">
                Describe any situation and Chakra will create a tailored Swedish practice session for
                you.
              </div>
            </div>
          </div>
          <div className="custom-scenario-input">
            <label htmlFor="custom-scenario-text">Describe your scenario:</label>
            <textarea
              id="custom-scenario-text"
              className="input"
              style={{ minHeight: '80px', resize: 'vertical' }}
              placeholder="e.g. I'm at IKEA trying to find the bathroom and a specific item…"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              aria-label="Custom scenario description"
            />
            <DispatchLaunch
              scenario="custom"
              customDescription={customText || undefined}
              phraseCategories={recentCategories}
              label="Start custom scenario"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
