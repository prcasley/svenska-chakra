import React, { useState } from 'react';
import { DispatchScenario, launchDispatch, copyPromptToClipboard } from '../lib/dispatch';

interface Props {
  scenario: DispatchScenario;
  customDescription?: string;
  phraseCategories?: string[];
  label?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
}

export default function DispatchLaunch({ scenario, customDescription, phraseCategories, label, difficulty }: Props) {
  const [copied, setCopied] = useState(false);
  const [launching, setLaunching] = useState(false);

  async function handleLaunch() {
    setLaunching(true);
    try {
      await launchDispatch({ scenario, customDescription, phraseCategories, difficulty });
    } catch (err) {
      console.warn('Dispatch launch failed, copying to clipboard:', err);
      await handleCopy();
    } finally {
      setLaunching(false);
    }
  }

  async function handleCopy() {
    try {
      await copyPromptToClipboard({ scenario, customDescription, phraseCategories, difficulty });
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Clipboard failed:', err);
    }
  }

  return (
    <div className="dispatch-launch">
      <button
        className="btn btn-primary dispatch-btn"
        onClick={handleLaunch}
        disabled={launching}
        aria-label="Practice with Claude AI"
      >
        <span className="dispatch-icon">⚡</span>
        {launching ? 'Opening...' : (label ?? 'Practice with Chakra')}
      </button>
      <button
        className="btn btn-ghost dispatch-copy-btn"
        onClick={handleCopy}
        aria-label="Copy prompt to clipboard"
        title="Copy prompt to paste manually"
      >
        {copied ? '✓ Copied!' : '📋 Copy prompt'}
      </button>
    </div>
  );
}
