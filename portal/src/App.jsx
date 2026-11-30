import React, { useRef, useState } from 'react';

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

function FeedbackPanels() {
  return (
    <div className="feedback-panels">
      <form
        className="panel"
        aria-labelledby="form-heading"
        autoComplete="off"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 id="form-heading">Feedback form</h2>
        <p>Use synthetic test data only. Do not enter real employee information.</p>
        <label htmlFor="employee-name">Name</label>
        <input id="employee-name" type="text" required />
        <label htmlFor="employee-feedback">Feedback</label>
        <textarea id="employee-feedback" rows={4} required />
      </form>

      <section className="panel" aria-labelledby="preview-heading">
        <h2 id="preview-heading">Feedback preview</h2>
        <p>Review feedback locally, without sending it to a server.</p>
        <div className="preview-empty">
          <Icon>
            <path d="M5 4h14v12H9l-4 4V4Zm4 5h6m-6 3h4" />
          </Icon>
          <p>No feedback to preview yet.</p>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const mainRef = useRef(null);

  function handleSkip(event) {
    event.preventDefault();
    mainRef.current?.focus();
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
          <FeedbackPanels />
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">Employee Feedback Portal · Local QA workstation</div>
      </footer>
    </div>
  );
}
