import { ArrowUpRight } from 'lucide-react';
import type { Engine } from '../data/engines';
import { EngineLogo } from './EngineLogo';

interface OrbitPanelProps {
  selected: Engine[];
  total: number;
  onEdit: () => void;
}

interface OrbitNode {
  key: string;
  angle: number;
  delay: number;
  engine?: Engine;
  overflow?: number;
}

export function OrbitPanel({ selected, total, onEdit }: OrbitPanelProps) {
  const count = selected.length;
  const nodes: OrbitNode[] = [];

  if (count > 0 && count <= 8) {
    selected.forEach((engine, index) => {
      nodes.push({
        key: engine.id,
        engine,
        angle: -90 + (360 / count) * index,
        delay: index * 45,
      });
    });
  } else if (count > 8) {
    const slots = 8;
    selected.slice(0, 7).forEach((engine, index) => {
      nodes.push({
        key: engine.id,
        engine,
        angle: -90 + (360 / slots) * index,
        delay: index * 45,
      });
    });
    nodes.push({
      key: 'overflow',
      overflow: count - 7,
      angle: -90 + (360 / slots) * 7,
      delay: 7 * 45,
    });
  }

  const roster = selected
    .slice(0, 4)
    .map((engine) => engine.name)
    .join(' · ');
  const moreCount = count - 4;
  const dots = String(count).padStart(2, '0');

  return (
    <aside className="orbit-panel" aria-label="Selected engines overview">
      <div className="orbit-panel__top">
        <span className="orbit-panel__label">
          <span
            className={`status-dot ${count === 0 ? 'is-idle' : ''}`}
            aria-hidden="true"
          />
          Live overview
        </span>
        <button type="button" className="orbit-panel__edit" onClick={onEdit}>
          Edit engines
          <ArrowUpRight size={14} strokeWidth={2.3} aria-hidden="true" />
        </button>
      </div>

      <p className="sr-only">
        {count} of {total} engines selected
        {count > 0 ? `: ${selected.map((engine) => engine.name).join(', ')}` : '.'}
      </p>

      <div className="orbit-stage" aria-hidden="true">
        <div className="orbit-ring orbit-ring--outer" />
        <div className="orbit-ring orbit-ring--mid" />
        <div className="orbit-ring orbit-ring--orbit" />

        {nodes.map((node) => {
          const radians = (node.angle * Math.PI) / 180;
          const x = 50 + 37.5 * Math.cos(radians);
          const y = 50 + 37.5 * Math.sin(radians);

          return (
            <div
              key={node.key}
              className={`orbit-node ${node.engine ? '' : 'orbit-node--more'}`.trim()}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                animationDelay: `${node.delay}ms`,
                backgroundColor: node.engine ? node.engine.tint : undefined,
              }}
              title={node.engine ? node.engine.name : `${node.overflow} more engines`}
            >
              {node.engine ? (
                <EngineLogo engine={node.engine} size="bare" />
              ) : (
                <span>+{node.overflow}</span>
              )}
            </div>
          );
        })}

        <div className="orbit-core">
          <span className="orbit-core__eyebrow">Selected</span>
          <strong className="orbit-core__count">{dots}</strong>
          <span className="orbit-core__label">
            {count === 1 ? 'engine' : 'engines'}
          </span>
        </div>
      </div>

      <p
        className="orbit-panel__roster"
        title={count > 0 ? selected.map((engine) => engine.name).join(', ') : undefined}
      >
        {count === 0 ? (
          <span className="is-empty">Pick an engine below to fill the lens.</span>
        ) : (
          <>
            {roster}
            {moreCount > 0 && <span> +{moreCount} more</span>}
          </>
        )}
      </p>

      <div className="orbit-panel__stats">
        <div className="orbit-panel__stat">
          <span>Tabs</span>
          <strong>{dots}</strong>
        </div>
        <div className="orbit-panel__stat">
          <span>Library</span>
          <strong>{total}</strong>
        </div>
        <div className="orbit-panel__stat">
          <span>Analytics</span>
          <strong className="is-none">None</strong>
        </div>
      </div>
    </aside>
  );
}
