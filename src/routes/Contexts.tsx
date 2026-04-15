import React from 'react';
import { useNavigate } from 'react-router-dom';
import { allContexts } from '../data/contexts/index';
import { ContextScenario } from '../types';
import './routes.css';

export default function Contexts() {
  const navigate = useNavigate();

  function handleTileClick(ctx: ContextScenario) {
    navigate(`/contexts/${ctx.id}`);
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Practice Contexts</h1>
        <p className="page-subtitle">Real-world Swedish scenarios</p>
      </div>

      <div className="contexts-grid" role="list" aria-label="Context scenarios">
        {allContexts.map((ctx) => (
          <button
            key={ctx.id}
            className="context-tile"
            style={{ background: ctx.color }}
            onClick={() => handleTileClick(ctx)}
            role="listitem"
            aria-label={`${ctx.name}: ${ctx.description}. ${ctx.phrases.length} phrases.`}
          >
            <span className="context-tile-count" aria-hidden="true">
              {ctx.phrases.length} phrases
            </span>
            <span className="context-tile-icon" aria-hidden="true">
              {ctx.icon}
            </span>
            <span className="context-tile-name">{ctx.name}</span>
            <span className="context-tile-desc">{ctx.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
