import React, { useState, useEffect, useRef } from 'react';
import {
  loadSettings,
  saveSettings,
  loadProgress,
  exportData,
  importData,
  resetProgress,
} from '../lib/storage';
import { getAllVoices, speak, isTTSSupported, initTTS } from '../lib/tts';
import { AppSettings } from '../types';
import { useToast } from '../components/Toast';
import './routes.css';

export default function Settings() {
  const { showSuccess, showError } = useToast();

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [ttsSupported, setTtsSupported] = useState(true);
  const [testPlaying, setTestPlaying] = useState(false);
  const [resetStep, setResetStep] = useState<0 | 1>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load TTS voices on mount
  useEffect(() => {
    setTtsSupported(isTTSSupported());
    if (isTTSSupported()) {
      initTTS().then(() => {
        const allVoices = getAllVoices();
        setVoices(allVoices);
      });
    }
  }, []);

  function updateSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
  }

  async function handleTestTTS() {
    if (testPlaying) return;
    setTestPlaying(true);
    try {
      await speak('Hej, välkommen till Svenska Chakra!', {
        voiceName: settings.ttsVoice,
        speed: settings.ttsSpeed,
      });
    } catch (err) {
      showError('TTS failed — please check your browser settings.');
    } finally {
      setTestPlaying(false);
    }
  }

  function handleExport() {
    try {
      const json = exportData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `svenska-chakra-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showSuccess('Progress exported!');
    } catch (err) {
      showError('Export failed.');
    }
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result;
      if (typeof text !== 'string') return;
      const result = importData(text);
      if (result.success) {
        showSuccess('Progress imported successfully!');
      } else {
        showError(`Import failed: ${result.error ?? 'Unknown error'}`);
      }
    };
    reader.readAsText(file);
    // Reset input so the same file can be re-selected
    e.target.value = '';
  }

  function handleResetClick() {
    if (resetStep === 0) {
      setResetStep(1);
    } else {
      resetProgress();
      setResetStep(0);
      showSuccess('Progress reset. Starting fresh!');
      // Refresh page state
      window.location.reload();
    }
  }

  // Swedish voices shown first, then all others
  const svVoices = voices.filter((v) => v.lang.startsWith('sv'));
  const otherVoices = voices.filter((v) => !v.lang.startsWith('sv'));

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Customise your learning experience</p>
      </div>

      <div className="settings-sections">

        {/* ── TTS Settings ──────────────────────────────────────── */}
        <div className="settings-card">
          <p className="settings-card-title">🔊 Text-to-Speech</p>

          {/* Voice selector */}
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Swedish Voice</div>
              <div className="settings-row-sub">
                {ttsSupported ? `${svVoices.length} Swedish voices available` : 'TTS not supported in this browser'}
              </div>
            </div>
            <div className="settings-row-control">
              <select
                className="settings-select"
                value={settings.ttsVoice ?? ''}
                onChange={(e) => updateSetting('ttsVoice', e.target.value || null)}
                disabled={!ttsSupported}
                aria-label="Select TTS voice"
              >
                <option value="">System default</option>
                {svVoices.length > 0 && (
                  <optgroup label="Swedish voices">
                    {svVoices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {otherVoices.length > 0 && (
                  <optgroup label="Other voices">
                    {otherVoices.slice(0, 20).map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          </div>

          {/* Speed slider */}
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Playback Speed</div>
              <div className="settings-row-sub">Adjust how fast Swedish is spoken</div>
            </div>
            <div className="settings-row-control">
              <div className="settings-speed-wrap">
                <input
                  type="range"
                  min={0.6}
                  max={1.5}
                  step={0.1}
                  value={settings.ttsSpeed}
                  onChange={(e) => updateSetting('ttsSpeed', parseFloat(e.target.value))}
                  disabled={!ttsSupported}
                  aria-label={`Playback speed: ${settings.ttsSpeed}x`}
                />
                <span className="settings-speed-label">{settings.ttsSpeed.toFixed(1)}×</span>
              </div>
            </div>
          </div>

          {/* Test button */}
          <div className="settings-btn-row">
            <button
              className="btn btn-secondary"
              onClick={handleTestTTS}
              disabled={!ttsSupported || testPlaying}
              aria-label="Test text-to-speech pronunciation"
            >
              {testPlaying ? '🔊 Playing…' : '🔊 Test pronunciation'}
            </button>
          </div>
        </div>

        {/* ── Display Settings ──────────────────────────────────── */}
        <div className="settings-card">
          <p className="settings-card-title">🖥 Display</p>

          {/* Dark mode (always on) */}
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Dark Mode</div>
              <div className="settings-row-sub">Always enabled in this version</div>
            </div>
            <div className="settings-row-control toggle-disabled" aria-hidden="true">
              <label className="toggle">
                <input type="checkbox" checked readOnly tabIndex={-1} />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>

          {/* Show IPA */}
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Show IPA</div>
              <div className="settings-row-sub">Display phonetic pronunciation guides</div>
            </div>
            <div className="settings-row-control">
              <label className="toggle" aria-label={`Show IPA: ${settings.showIPA ? 'on' : 'off'}`}>
                <input
                  type="checkbox"
                  checked={settings.showIPA}
                  onChange={(e) => updateSetting('showIPA', e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>

          {/* Auto-play audio */}
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Auto-play Audio</div>
              <div className="settings-row-sub">Speak phrase automatically on card reveal</div>
            </div>
            <div className="settings-row-control">
              <label
                className="toggle"
                aria-label={`Auto-play audio: ${settings.autoPlayAudio ? 'on' : 'off'}`}
              >
                <input
                  type="checkbox"
                  checked={settings.autoPlayAudio}
                  onChange={(e) => updateSetting('autoPlayAudio', e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>
        </div>

        {/* ── Data Management ───────────────────────────────────── */}
        <div className="settings-card">
          <p className="settings-card-title">💾 Data Management</p>

          <div className="settings-btn-row" style={{ paddingTop: 'var(--spacing-md)' }}>
            <button
              className="btn btn-secondary btn-full"
              onClick={handleExport}
              aria-label="Export progress data as JSON file"
            >
              ⬇️ Export progress
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="import-file-input"
              onChange={handleImportFile}
              aria-label="Select JSON file to import"
            />
            <button
              className="btn btn-secondary btn-full"
              onClick={handleImportClick}
              aria-label="Import progress from JSON file"
            >
              ⬆️ Import progress
            </button>

            <button
              className={`btn btn-full ${resetStep === 1 ? 'btn-danger' : 'btn-secondary'}`}
              onClick={handleResetClick}
              aria-label={
                resetStep === 0
                  ? 'Reset all progress (first click)'
                  : 'Confirm reset — this cannot be undone'
              }
            >
              {resetStep === 0 ? '🗑 Reset all progress' : '⚠️ Confirm reset — cannot be undone'}
            </button>
            {resetStep === 1 && (
              <button
                className="btn btn-ghost btn-full"
                onClick={() => setResetStep(0)}
                aria-label="Cancel reset"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* ── App Info ──────────────────────────────────────────── */}
        <div className="settings-card">
          <p className="settings-card-title">ℹ️ About</p>
          <div className="app-info">
            <p>
              <strong>Svenska Chakra</strong> — v0.1.0
            </p>
            <p style={{ marginTop: '8px' }}>
              All phrases are sourced from{' '}
              <a
                href="https://lexin.nada.kth.se/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Lexin
              </a>
              ,{' '}
              <a
                href="https://si.se/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Swedish Institute
              </a>
              , and{' '}
              <a
                href="http://folkets-lexikon.csc.kth.se/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Folkets Lexikon
              </a>
              .
            </p>
            <p style={{ marginTop: '8px', color: 'var(--color-text-dim)' }}>
              Phrases marked ✓ verified have been cross-checked across multiple sources.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
