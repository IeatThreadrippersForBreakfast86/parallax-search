import { useState } from 'react';
import type { Engine } from '../data/engines';

interface EngineLogoProps {
  engine: Engine;
  size?: 'xs' | 'sm' | 'md' | 'bare';
}

export function EngineLogo({ engine, size = 'md' }: EngineLogoProps) {
  const [failed, setFailed] = useState(false);
  const src = `${import.meta.env.BASE_URL}logos/${engine.logo}`;

  return (
    <span
      className={`engine-logo engine-logo--${size}`}
      style={size === 'bare' ? undefined : { backgroundColor: engine.tint }}
      aria-hidden="true"
    >
      {failed ? (
        <span className="engine-logo__fallback">{engine.name.charAt(0)}</span>
      ) : (
        <img
          src={src}
          alt=""
          draggable={false}
          loading={size === 'bare' || size === 'xs' ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
