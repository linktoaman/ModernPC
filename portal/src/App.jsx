import React, { useRef, useState } from 'react';

import FeedbackForm from './FeedbackForm.jsx';
import SubmissionPreview from './SubmissionPreview.jsx';

function Icon({ children }) {
  return (
    <svg
      className="shell-icon"
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function ThemeToggle({ isDark, onToggle }) {
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={onToggle}
    >
      <Icon>
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
          </>
        ) : (
          <path d="M20.8 14.2A9 9 0 0 1 9.8 3.2 9 9 0 1 0 20.8 14.2Z" />
        )}
      </Icon>
    </button>
  );
}

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const mainRef = useRef(null);

  function handleSkip(event) {
    event.preventDefault();
    mainRef.current?.focus();
  }

  function handleFeedbackSubmit(values) {
    setSnapshot((previous) => ({
      ...values,
      submissionCount: (previous?.submissionCount ?? 0) + 1,
    }));
  }

  return (
    <div className="workspace" data-theme={isDark ? 'dark' : 'light'}>
      <a className="skip-link" href="#main-content" onClick={handleSkip}>
        Skip to content
      </a>
      <header className="site-header">
        <div className="container header-content">
          <div className="brand">
            <span className="brand-icon">
              <Icon>
                <path d="M4 5h16v12H9l-5 4V5Zm4 4h8m-8 4h5" />
              </Icon>
            </span>
            <div>
              <strong>Employee Feedback Portal</strong>
              <span className="brand-subtitle">QA workspace</span>
            </div>
          </div>
          <div className="header-actions">
            <nav aria-label="Workspace">
              <a href="#feedback" aria-current="location">Feedback form</a>
            </nav>
            <ThemeToggle isDark={isDark} onToggle={() => setIsDark((current) => !current)} />
          </div>
        </div>
      </header>

      <main className="container main-content" id="main-content" ref={mainRef} tabIndex={-1}>
        <section id="feedback" tabIndex={-1} aria-labelledby="feedback-heading">
          <div className="hero">
            <div>
              <p className="eyebrow">Feedback portal</p>
              <h1 id="feedback-heading">Employee feedback</h1>
              <p>Practice entering employee feedback with synthetic data on this QA workstation.</p>
            </div>
            <span className="workstation-badge">QA workstation only</span>
          </div>
          <div className="feedback-panels">
            <FeedbackForm onSubmit={handleFeedbackSubmit} />
            <SubmissionPreview snapshot={snapshot} />
          </div>
          <aside className="tab-callout" aria-labelledby="tab-callout-heading">
            <strong id="tab-callout-heading">Feedback stays in this tab</strong>
            <p>Nothing is sent or saved. Reloading clears the draft and preview.</p>
          </aside>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">Employee Feedback Portal · Local QA workstation</div>
      </footer>
    </div>
  );
}
