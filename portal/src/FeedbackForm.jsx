import React, { useId, useLayoutEffect, useRef, useState } from 'react';

export default function FeedbackForm({ onSubmit }) {
  const id = useId();
  const nameRef = useRef(null);
  const feedbackRef = useRef(null);
  const [name, setName] = useState('');
  const [feedback, setFeedback] = useState('');
  const [nameError, setNameError] = useState(false);
  const [feedbackError, setFeedbackError] = useState(false);
  const [focusRequest, setFocusRequest] = useState(null);
  const nameErrorId = `${id}-name-error`;
  const feedbackErrorId = `${id}-feedback-error`;
  const feedbackHintId = `${id}-feedback-hint`;
  const feedbackDescription = feedbackError
    ? `${feedbackHintId} ${feedbackErrorId}`
    : feedbackHintId;

  useLayoutEffect(() => {
    if (focusRequest) {
      const firstInvalid = focusRequest.field === 'name' ? nameRef : feedbackRef;
      firstInvalid.current?.focus();
    }
  }, [focusRequest]);

  function handleSubmit(event) {
    event.preventDefault();
    const nameMissing = name.trim() === '';
    const feedbackMissing = feedback.trim() === '';
    setNameError(nameMissing);
    setFeedbackError(feedbackMissing);

    if (nameMissing || feedbackMissing) {
      setFocusRequest({ field: nameMissing ? 'name' : 'feedback' });
      return;
    }

    onSubmit({ name, feedback });
  }

  return (
    <form
      className="panel"
      aria-labelledby={`${id}-heading`}
      autoComplete="off"
      noValidate
      onSubmit={handleSubmit}
    >
      <h2 id={`${id}-heading`}>Enter test feedback</h2>
      <p>Use synthetic test data only. Both fields are required.</p>

      <label htmlFor={`${id}-name`}>Name</label>
      <input
        id={`${id}-name`}
        type="text"
        ref={nameRef}
        required
        autoComplete="off"
        placeholder="Example: Test Employee"
        value={name}
        aria-invalid={nameError || undefined}
        aria-describedby={nameError ? nameErrorId : undefined}
        onChange={(event) => {
          const value = event.target.value;
          setName(value);
          if (nameError && value.trim() !== '') setNameError(false);
        }}
      />
      {nameError && <p className="field-error" id={nameErrorId}>Enter a name.</p>}

      <label htmlFor={`${id}-feedback`}>Feedback</label>
      <textarea
        id={`${id}-feedback`}
        ref={feedbackRef}
        rows={4}
        required
        autoComplete="off"
        placeholder="Example: Test feedback for the QA walkthrough."
        value={feedback}
        aria-invalid={feedbackError || undefined}
        aria-describedby={feedbackDescription}
        onChange={(event) => {
          const value = event.target.value;
          setFeedback(value);
          if (feedbackError && value.trim() !== '') setFeedbackError(false);
        }}
      />
      <p className="field-hint" id={feedbackHintId}>
        The preview displays feedback literally as plain text.
      </p>
      {feedbackError && <p className="field-error" id={feedbackErrorId}>Enter your feedback.</p>}

      <button className="submit-feedback" type="submit">Submit feedback</button>
      <div className="visually-hidden" role="status">
        {(nameError || feedbackError) && 'Feedback not submitted. Correct the required fields.'}
      </div>
    </form>
  );
}
