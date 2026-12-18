import { useMemo, useState } from 'react';
import { Check, Info } from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_KICKERS,
  ENGINES,
  PRESETS,
  type CategoryId,
} from '../data/engines';
import { EngineLogo } from './EngineLogo';

type FilterId = 'all' | CategoryId;

interface EngineSectionProps {
  selectedIds: string[];
  onToggle: (id: string) => void;
  onApplyPreset: (engineIds: string[]) => void;
  onSelectMany: (engineIds: string[]) => void;
  onClear: () => void;
}

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  ...CATEGORIES,
];

function countFor(filter: FilterId): number {
  return filter === 'all'
    ? ENGINES.length
    : ENGINES.filter((engine) => engine.category === filter).length;
}

export function EngineSection({
  selectedIds,
  onToggle,
  onApplyPreset,
  onSelectMany,
  onClear,
}: EngineSectionProps) {
  const [filter, setFilter] = useState<FilterId>('all');

  const visibleEngines = useMemo(
    () =>
      filter === 'all'
        ? ENGINES
        : ENGINES.filter((engine) => engine.category === filter),
    [filter],
  );

  const activePreset = PRESETS.find(
    (preset) =>
      preset.engines.length === selectedIds.length &&
      preset.engines.every((id) => selectedIds.includes(id)),
  );
  const allVisibleSelected = visibleEngines.every((engine) =>
    selectedIds.includes(engine.id),
  );
  const noneSelected = selectedIds.length === 0;
  const selectedCount = String(selectedIds.length).padStart(2, '0');

  return (
    <section id="engines" className="engines" aria-labelledby="engines-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__tag">02</span>
              <span className="eyebrow__line" aria-hidden="true" />
              Choose your lenses
            </p>
            <h2 id="engines-title" className="section-title">
              Where should we <em>look?</em>
            </h2>
          </div>
          <div className="section-head__aside">
            <p>
              Mix the big indexes with specialist sources. Your picks stay saved
              in this browser, ready for the next question.
            </p>
            <div className="section-count" aria-live="polite">
              <strong>{selectedCount}</strong>
              <span>of {ENGINES.length} engines selected</span>
            </div>
          </div>
        </div>

        <div className="engine-toolbar">
          <span className="toolbar-label">Quick sets</span>
          <div className="preset-pills" role="group" aria-label="Quick engine sets">
            {PRESETS.map((preset) => {
              const active = activePreset?.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-pill ${active ? 'is-active' : ''}`.trim()}
                  aria-pressed={active}
                  onClick={() => onApplyPreset(preset.engines)}
                >
                  <span>{preset.name}</span>
                  <span className="preset-pill__count" aria-hidden="true">
                    {preset.engines.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="filter-bar">
          <div
            className="filter-tabs"
            role="group"
            aria-label="Filter engines by type"
          >
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`filter-tab ${filter === item.id ? 'is-active' : ''}`.trim()}
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
                <span aria-hidden="true">{countFor(item.id)}</span>
              </button>
            ))}
          </div>
          <div className="bulk-actions">
            <button
              type="button"
              onClick={() =>
                onSelectMany(visibleEngines.map((engine) => engine.id))
              }
              disabled={allVisibleSelected}
            >
              {filter === 'all' ? 'Select all' : 'Select shown'}
            </button>
            <span aria-hidden="true">/</span>
            <button type="button" onClick={onClear} disabled={noneSelected}>
              Clear all
            </button>
          </div>
        </div>

        <div className="engine-grid" key={filter}>
          {visibleEngines.map((engine, index) => {
            const selected = selectedIds.includes(engine.id);
            return (
              <button
                key={engine.id}
                type="button"
                className={`engine-card ${selected ? 'is-selected' : ''}`.trim()}
                aria-pressed={selected}
                onClick={() => onToggle(engine.id)}
                style={{ animationDelay: `${Math.min(index, 12) * 22}ms` }}
              >
                <EngineLogo engine={engine} size="md" />
                <span className="engine-card__body">
                  <span className="engine-card__kicker">
                    {CATEGORY_KICKERS[engine.category]}
                  </span>
                  <span className="engine-card__name">{engine.name}</span>
                  <span className="engine-card__desc">{engine.description}</span>
                </span>
                <span className="engine-card__check" aria-hidden="true">
                  {selected && <Check size={14} strokeWidth={3.2} />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="engines-note">
          <Info size={17} strokeWidth={2.1} aria-hidden="true" />
          <p>
            <strong>How tabs work:</strong> each selected engine opens its own
            results page in a new tab. If your browser blocks extra tabs,
            Parallax gives you a launchpad to open each one with a single click.
          </p>
        </div>
      </div>
    </section>
  );
}
