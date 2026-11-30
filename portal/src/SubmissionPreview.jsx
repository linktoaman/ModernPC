import React from 'react';

export default function SubmissionPreview({ snapshot }) {
  return (
    <section className="panel" aria-labelledby="preview-heading">
      <div className="preview-header">
        <h2 id="preview-heading">Feedback preview</h2>
        <span className="preview-badge" data-submitted={snapshot !== null}>
          {snapshot ? 'Submitted' : 'Not submitted'}
        </span>
      </div>
      <p>Review feedback locally, without sending it to a server.</p>

      <div className="preview-confirmation" role="status">
        {snapshot && (
          <>
            <strong>Feedback submitted.</strong>
            <span className="visually-hidden">
              {` The plain-text preview is ready. Submission ${snapshot.submissionCount}.`}
            </span>
          </>
        )}
      </div>
      {snapshot ? (
        <dl className="preview-values">
          <dt>Name</dt>
          <dd>{snapshot.name}</dd>
          <dt>Feedback</dt>
          <dd>{snapshot.feedback}</dd>
        </dl>
      ) : (
        <div className="preview-empty">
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
            <path d="M5 4h14v12H9l-4 4V4Zm4 5h6m-6 3h4" />
          </svg>
          <strong>No feedback yet</strong>
          <p>The submitted name and feedback will appear here.</p>
        </div>
      )}

      <footer className="preview-footer">Plain-text preview</footer>
    </section>
  );
}
