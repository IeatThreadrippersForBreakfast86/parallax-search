import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  ArrowUpRight,
  CircleAlert,
  Clock,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { DispatchDialog, type Dispatch } from './components/DispatchDialog';
import { EngineLogo } from './components/EngineLogo';
import { EngineSection } from './components/EngineSection';
import { OrbitPanel } from './components/OrbitPanel';
import {
  DEFAULT_ENGINE_IDS,
  ENGINES,
  SUGGESTIONS,
} from './data/engines';
import { openSearchTab } from './lib/browser';

const ENGINE_STORAGE_KEY = 'parallax.engines.v1';
const HISTORY_STORAGE_KEY = 'parallax.history.v1';
const HISTORY_LIMIT = 4;
const GITHUB_URL =
  'https://github.com/IeatThreadrippersForBreakfast86/parallax-search';

const STEPS = [
  {
    title: 'Pick your lenses',
    body: 'Tap the engines you want in the mix. Start from a quick set or build your own combination.',
  },
  {
    title: 'Ask once',
    body: 'Type your question and press search. Parallax builds a matching query link for every selected engine.',
  },
  {
    title: 'Compare the results',
    body: 'Each engine opens in a new tab. If your browser blocks extra tabs, open them one at a time from the launchpad.',
  },
];

function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: getScrollBehavior(),
    block: 'start',
  });
}

function loadSelectedEngines(): string[] {
  try {
    const raw = window.localStorage.getItem(ENGINE_STORAGE_KEY);
    if (raw === null) return [...DEFAULT_ENGINE_IDS];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_ENGINE_IDS];
    const wanted = new Set(
      parsed.filter((id): id is string => typeof id === 'string'),
    );
    return ENGINES.filter((engine) => wanted.has(engine.id)).map(
      (engine) => engine.id,
    );
  } catch {
    return [...DEFAULT_ENGINE_IDS];
  }
}

function loadHistory(): string[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

interface SearchError {
  message: string;
  target: 'query' | 'engines';
}

export default function App() {
  const [selectedIds, setSelectedIds] = useState<string[]>(loadSelectedEngines);
  const [history, setHistory] = useState<string[]>(loadHistory);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<SearchError | null>(null);
  const [dispatch, setDispatch] = useState<Dispatch | null>(null);
  const [showDock, setShowDock] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);

  const selectedEngines = useMemo(
    () => ENGINES.filter((engine) => selectedIds.includes(engine.id)),
    [selectedIds],
  );

  const focusComposer = useCallback((selectAll = false) => {
    const input = inputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    if (selectAll) input.select();
    composerRef.current?.scrollIntoView({
      behavior: getScrollBehavior(),
      block: 'center',
    });
  }, []);

  // Persist engine picks and recent searches in this browser only.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        ENGINE_STORAGE_KEY,
        JSON.stringify(selectedIds),
      );
    } catch {
      // Storage can be unavailable in strict private modes.
    }
  }, [selectedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Storage can be unavailable in strict private modes.
    }
  }, [history]);

  // Show the compact search dock once the main composer scrolls out of view.
  useEffect(() => {
    const element = composerRef.current;
    if (!element || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowDock(
          !entry.isIntersecting && entry.boundingClientRect.top < 0,
        );
      },
      { rootMargin: '-76px 0px 0px 0px', threshold: 0 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // "/" or Ctrl/Cmd+K jumps to the search field.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (dispatch) return;
      const target = event.target as HTMLElement | null;
      const isTyping =
        !!target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const isCommandK =
        event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey);

      if (isCommandK) {
        event.preventDefault();
        focusComposer(true);
        return;
      }

      if (
        event.key === '/' &&
        !isTyping &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        focusComposer(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, focusComposer]);

  const runSearch = useCallback(
    (rawQuery?: string) => {
      const text = (rawQuery ?? query).replace(/\s+/g, ' ').trim();

      if (!text) {
        setError({ message: 'Type something to search first.', target: 'query' });
        focusComposer();
        return;
      }

      const engines = ENGINES.filter((engine) =>
        selectedIds.includes(engine.id),
      );

      if (engines.length === 0) {
        setError({
          message: 'Pick at least one engine below, then press search again.',
          target: 'engines',
        });
        scrollToId('engines');
        return;
      }

      setError(null);
      setQuery(text);

      // Open every tab inside this click/keypress so pop-up blockers allow them
      // when the browser's settings permit multiple tabs.
      const targets = engines.map((engine) => {
        const url = engine.buildUrl(text);
        return {
          engineId: engine.id,
          url,
          opened: openSearchTab(url),
        };
      });

      setHistory((previous) => [
        text,
        ...previous.filter(
          (item) => item.toLowerCase() !== text.toLowerCase(),
        ),
      ].slice(0, HISTORY_LIMIT));

      setDispatch({ query: text, targets });
    },
    [focusComposer, query, selectedIds],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runSearch();
  };

  const handleInputKeyDown = (
    event: ReactKeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Escape') {
      if (error) {
        setError(null);
      } else {
        event.currentTarget.blur();
      }
    }
  };

  const toggleEngine = useCallback((id: string) => {
    setSelectedIds((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }
      return ENGINES.filter(
        (engine) => engine.id === id || previous.includes(engine.id),
      ).map((engine) => engine.id);
    });
    setError(null);
  }, []);

  const applyPreset = useCallback((engineIds: string[]) => {
    setSelectedIds(
      ENGINES.filter((engine) => engineIds.includes(engine.id)).map(
        (engine) => engine.id,
      ),
    );
    setError(null);
  }, []);

  const selectEngines = useCallback((engineIds: string[]) => {
    setSelectedIds((previous) =>
      ENGINES.filter(
        (engine) => engineIds.includes(engine.id) || previous.includes(engine.id),
      ).map((engine) => engine.id),
    );
    setError(null);
  }, []);

  const clearEngines = useCallback(() => {
    setSelectedIds([]);
    setError(null);
  }, []);

  const clearHistory = () => {
    setHistory([]);
  };

  const engineCount = selectedEngines.length;
  const ctaLabel =
    engineCount === 0
      ? 'Pick engines'
      : `Search ${engineCount} ${engineCount === 1 ? 'engine' : 'engines'}`;

  let selectionSummary = 'No engines selected';
  if (engineCount === 1) {
    selectionSummary = selectedEngines[0].name;
  } else if (engineCount === 2) {
    selectionSummary = `${selectedEngines[0].name} & ${selectedEngines[1].name}`;
  } else if (engineCount > 2) {
    selectionSummary = `${selectedEngines[0].name}, ${selectedEngines[1].name} +${engineCount - 2} more`;
  }

  const dockVisible = showDock && !dispatch;
  const trimmedQuery = query.trim();
  const dockTitle =
    engineCount === 0
      ? 'Pick an engine to begin'
      : trimmedQuery
        ? `“${trimmedQuery}”`
        : 'Ready for your next question';
  const dockMeta =
    engineCount === 0
      ? 'Choose at least one below'
      : `${engineCount} ${engineCount === 1 ? 'engine' : 'engines'} selected`;
  const dockAction =
    engineCount === 0
      ? 'Pick engines'
      : trimmedQuery
        ? 'Search all'
        : 'Type a query';

  const handleDockAction = () => {
    if (engineCount === 0) {
      scrollToId('engines');
      return;
    }
    if (!trimmedQuery) {
      focusComposer();
      return;
    }
    runSearch();
  };

  return (
    <div className="app">
      <header className="site-header">
        <div className="container site-header__inner">
          <a className="brand" href="#top" aria-label="Parallax — back to top">
            <BrandMark size={34} />
            <span className="brand__word">parallax</span>
          </a>

          <nav className="site-nav" aria-label="Primary">
            <a className="site-nav__link nav-optional" href="#search">
              Search
            </a>
            <a className="site-nav__link" href="#engines">
              Engines
            </a>
            <a className="site-nav__link nav-optional" href="#how">
              How it works
            </a>
          </nav>

          <span className="header-note">
            <span className="local-dot" aria-hidden="true" />
            No analytics
          </span>
        </div>
      </header>

      <main id="top">
        <section id="search" className="hero" aria-labelledby="hero-title">
          <div className="container hero__grid">
            <div className="hero__copy">
              <p className="eyebrow hero__eyebrow">
                <span className="eyebrow__tag">01</span>
                <span className="eyebrow__line" aria-hidden="true" />
                Multi-engine search desk
              </p>

              <h1 id="hero-title" className="hero__title">
                <span className="hero__title-line">One query.</span>
                <span className="hero__title-line">
                  Every <em>angle.</em>
                </span>
              </h1>

              <p className="hero__lede">
                Parallax sends one query to every search engine you pick. Each
                engine opens its own results in a new tab, so you can compare
                answers in seconds.
              </p>

              <div className="composer-wrap" ref={composerRef}>
                <form
                  className="composer"
                  onSubmit={handleSubmit}
                  noValidate
                  aria-label="Search across selected engines"
                >
                  <div className="composer__main">
                    <div className="composer__field">
                      <Search
                        className="composer__icon"
                        size={22}
                        strokeWidth={2.1}
                        aria-hidden="true"
                      />
                      <label className="sr-only" htmlFor="search-input">
                        Search query
                      </label>
                      <input
                        id="search-input"
                        ref={inputRef}
                        name="q"
                        type="text"
                        inputMode="search"
                        enterKeyHint="search"
                        placeholder="What do you want to find?"
                        value={query}
                        onChange={(event) => {
                          setQuery(event.target.value);
                          if (error) setError(null);
                        }}
                        onKeyDown={handleInputKeyDown}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        maxLength={400}
                        aria-invalid={error?.target === 'query' ? true : undefined}
                        aria-describedby={error ? 'search-error' : undefined}
                      />
                    </div>

                    <button type="submit" className="search-button">
                      <span>{ctaLabel}</span>
                      <ArrowUpRight
                        size={18}
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="composer__foot">
                    <div
                      className="composer__selection"
                      title={
                        engineCount > 0
                          ? selectedEngines.map((engine) => engine.name).join(', ')
                          : 'No engines selected'
                      }
                    >
                      {engineCount > 0 && (
                        <span className="mini-stack" aria-hidden="true">
                          {selectedEngines.slice(0, 3).map((engine) => (
                            <EngineLogo
                              key={engine.id}
                              engine={engine}
                              size="xs"
                            />
                          ))}
                        </span>
                      )}
                      <span>{selectionSummary}</span>
                    </div>

                    <div className="composer__hints" aria-hidden="true">
                      <span>
                        <kbd>/</kbd> focus
                      </span>
                      <span className="hint-dot">·</span>
                      <span>
                        <kbd>↵</kbd> search
                      </span>
                    </div>
                  </div>
                </form>

                {error && (
                  <p className="composer__error" id="search-error" role="alert">
                    <CircleAlert
                      size={15}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span>{error.message}</span>
                  </p>
                )}
              </div>

              <div className="hero__extras">
                <div className="suggestion-row">
                  <span className="suggestion-row__label">Try it</span>
                  <div className="suggestion-row__chips">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className="suggestion-chip"
                        onClick={() => runSearch(suggestion)}
                      >
                        <span>{suggestion}</span>
                        <ArrowUpRight
                          size={13}
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {history.length > 0 && (
                  <div className="suggestion-row suggestion-row--recent">
                    <span className="suggestion-row__label">
                      <Clock size={12} strokeWidth={2.2} aria-hidden="true" />
                      Recent
                    </span>
                    <div className="suggestion-row__chips">
                      {history.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className="suggestion-chip suggestion-chip--recent"
                          onClick={() => runSearch(item)}
                          title={`Search “${item}” again`}
                        >
                          <RotateCcw
                            size={12}
                            strokeWidth={2.2}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        className="text-button"
                        onClick={clearHistory}
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="hero__visual">
              <OrbitPanel
                selected={selectedEngines}
                total={ENGINES.length}
                onEdit={() => scrollToId('engines')}
              />
            </div>
          </div>
        </section>

        <EngineSection
          selectedIds={selectedIds}
          onToggle={toggleEngine}
          onApplyPreset={applyPreset}
          onSelectMany={selectEngines}
          onClear={clearEngines}
        />

        <section id="how" className="how" aria-labelledby="how-title">
          <div className="container">
            <div className="how__head">
              <div>
                <p className="eyebrow eyebrow--dark">
                  <span className="eyebrow__tag">03</span>
                  <span className="eyebrow__line" aria-hidden="true" />
                  How it works
                </p>
                <h2 id="how-title" className="section-title section-title--light">
                  <span className="how__title-part">Three steps.</span>{' '}
                  <em className="how__title-part">Zero retyping.</em>
                </h2>
              </div>
              <p className="how__lede">
                Parallax does not copy or filter results. It sends your query to
                each engine&rsquo;s own search page, so the original sources can
                speak for themselves.
              </p>
            </div>

            <ol className="how__steps">
              {STEPS.map((step, index) => (
                <li key={step.title} className="how-step">
                  <span className="how-step__num" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>

            <div className="how__foot">
              <ShieldCheck size={17} strokeWidth={2.1} aria-hidden="true" />
              <p>
                No account. No server. Your engine picks and recent searches
                stay in this browser.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="site-footer__inner">
            <div className="site-footer__brand">
              <BrandMark size={30} />
              <span className="site-footer__name">parallax</span>
            </div>
            <p className="site-footer__tag">One query. Every angle.</p>
            <nav className="site-footer__links" aria-label="Footer">
              <a href="#search">Search</a>
              <a href="#engines">Engines</a>
              <a href="#how">How it works</a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            </nav>
          </div>
          <div className="site-footer__base">
            <span>© 2026 Parallax</span>
            <span>No account needed. Picks stay on this device.</span>
            <button
              type="button"
              onClick={() =>
                window.scrollTo({ top: 0, behavior: getScrollBehavior() })
              }
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </footer>

      <div
        className={`search-dock ${dockVisible ? 'is-visible' : ''}`.trim()}
        aria-hidden={!dockVisible}
      >
        <div className="search-dock__inner">
          {engineCount > 0 ? (
            <span className="search-dock__logos" aria-hidden="true">
              {selectedEngines.slice(0, 3).map((engine) => (
                <EngineLogo key={engine.id} engine={engine} size="xs" />
              ))}
            </span>
          ) : (
            <span className="search-dock__placeholder" aria-hidden="true">
              <Search size={15} strokeWidth={2.2} />
            </span>
          )}

          <div className="search-dock__text">
            <span className="search-dock__title">{dockTitle}</span>
            <span className="search-dock__meta">{dockMeta}</span>
          </div>

          <button
            type="button"
            className="search-dock__btn"
            onClick={handleDockAction}
            tabIndex={dockVisible ? 0 : -1}
          >
            {dockAction}
            <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {dispatch && (
        <DispatchDialog dispatch={dispatch} onClose={() => setDispatch(null)} />
      )}
    </div>
  );
}
