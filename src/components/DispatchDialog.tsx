import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type SyntheticEvent,
} from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { ENGINES } from '../data/engines';
import { openSearchTab } from '../lib/browser';
import { EngineLogo } from './EngineLogo';

interface DispatchTarget {
  engineId: string;
  url: string;
  opened: boolean;
}

export interface Dispatch {
  query: string;
  targets: DispatchTarget[];
}

interface DispatchDialogProps {
  dispatch: Dispatch;
  onClose: () => void;
}

const engineById = new Map(ENGINES.map((engine) => [engine.id, engine]));

export function DispatchDialog({ dispatch, onClose }: DispatchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [targets, setTargets] = useState<DispatchTarget[]>(dispatch.targets);
  const [retryNote, setRetryNote] = useState<string | null>(null);

  const total = targets.length;
  const openedCount = targets.filter((target) => target.opened).length;
  const blockedCount = total - openedCount;
  const allOpened = blockedCount === 0;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');

    return () => {
      document.body.classList.remove('modal-open');
      if (dialog.open) dialog.close();
    };
  }, []);

  const requestClose = () => {
    onClose();
  };

  const handleBackdropClick = (event: ReactMouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) {
      requestClose();
    }
  };

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    requestClose();
  };

  const handleManualOpen = (engineId: string) => {
    setTargets((previous) =>
      previous.map((target) =>
        target.engineId === engineId ? { ...target, opened: true } : target,
      ),
    );
  };

  const handleOpenRemaining = () => {
    let stillBlocked = 0;
    const next = targets.map((target) => {
      if (target.opened) return target;
      const opened = openSearchTab(target.url);
      if (!opened) stillBlocked += 1;
      return opened ? { ...target, opened: true } : target;
    });

    setTargets(next);

    if (stillBlocked === 0) {
      setRetryNote('Every tab is open. Return here any time to reopen an engine.');
    } else {
      setRetryNote(
        `${stillBlocked} ${stillBlocked === 1 ? 'tab is' : 'tabs are'} still blocked. Use the “Open tab” ${stillBlocked === 1 ? 'button' : 'buttons'} above.`,
      );
    }
  };

  let title = 'Sent to every engine.';
  let summary: string;

  if (allOpened) {
    summary =
      total === 1
        ? 'Your tab is open. See what this engine found.'
        : `All ${total} tabs are open. Compare what each engine found.`;
  } else if (openedCount === 0) {
    title = 'Your tabs are ready.';
    summary =
      total === 1
        ? 'Your browser blocked the automatic tab, so open it below with one click.'
        : `Your browser blocked the automatic tabs, so open each of the ${total} engines below with one click.`;
  } else {
    title = 'A few tabs need a nudge.';
    summary = `${openedCount} of ${total} tabs opened. Open the rest below, one click each.`;
  }

  return (
    <dialog
      ref={dialogRef}
      className="dispatch"
      aria-labelledby="dispatch-title"
      aria-describedby="dispatch-summary"
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className="dispatch__panel">
        <header className="dispatch__head">
          <div className="dispatch__top">
            <span className="dispatch__eyebrow">
              <span
                className={`status-dot ${allOpened ? '' : 'is-warn'}`.trim()}
                aria-hidden="true"
              />
              Dispatch report
            </span>
            <button
              type="button"
              className="dispatch__close"
              onClick={requestClose}
              aria-label="Close dispatch report"
            >
              <X size={17} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          <h2 id="dispatch-title" className="dispatch__title">
            {title}
          </h2>
          <p className="dispatch__query" title={dispatch.query}>
            “{dispatch.query}”
          </p>
          <p id="dispatch-summary" className="dispatch__summary">
            {summary}
          </p>
        </header>

        <div className="dispatch__body">
          <ul className="dispatch__list">
            {targets.map((target) => {
              const engine = engineById.get(target.engineId);
              if (!engine) return null;

              return (
                <li
                  key={target.engineId}
                  className={`dispatch-row ${target.opened ? '' : 'is-blocked'}`.trim()}
                >
                  <EngineLogo engine={engine} size="sm" />
                  <div className="dispatch-row__info">
                    <span className="dispatch-row__name">
                      {target.opened && (
                        <span className="sr-only">Opened. </span>
                      )}
                      {engine.name}
                    </span>
                    <span className="dispatch-row__domain">{engine.domain}</span>
                  </div>
                  {target.opened ? (
                    <div className="dispatch-row__done">
                      <span className="opened-tag">
                        <Check size={12} strokeWidth={3} aria-hidden="true" />
                        Opened
                      </span>
                      <a
                        className="row-link row-link--quiet"
                        href={target.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Reopen
                        <ArrowUpRight size={13} strokeWidth={2.3} aria-hidden="true" />
                      </a>
                    </div>
                  ) : (
                    <a
                      className="row-link row-link--primary"
                      href={target.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleManualOpen(target.engineId)}
                    >
                      Open tab
                      <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
          {retryNote && (
            <p className="dispatch__note" role="status">
              {retryNote}
            </p>
          )}
        </div>

        <footer className="dispatch__foot">
          <p className="dispatch__hint">
            Each link opens the engine&rsquo;s own results page in a new tab.
          </p>
          <div className="dispatch__actions">
            {!allOpened && (
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleOpenRemaining}
              >
                Open remaining ({blockedCount})
              </button>
            )}
            <button
              type="button"
              className={`btn ${allOpened ? 'btn--primary' : 'btn--ghost'}`}
              onClick={requestClose}
            >
              {allOpened ? 'Done' : 'Close'}
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
