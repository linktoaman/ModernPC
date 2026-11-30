import { expect, test } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import App from '../src/App.jsx';

function renderFeedback() {
  const user = userEvent.setup();
  render(<App />);

  const form = within(screen.getByRole('form', { name: 'Enter test feedback' }));
  const preview = screen.getByRole('region', { name: 'Feedback preview' });

  return {
    user,
    form,
    name: form.getByRole('textbox', { name: 'Name' }),
    feedback: form.getByRole('textbox', { name: 'Feedback' }),
    submit: form.getByRole('button', { name: 'Submit feedback' }),
    preview,
  };
}

function previewValues(preview) {
  return Array.from(preview.querySelectorAll('dd'), (value) => value.textContent);
}

/** Run 9acc1a4c19914789a69445414913926e, TASK-003, AC-004: rejects two blank fields. */
test('reports both empty fields and focuses Name first', async () => {
  const { user, form, name, feedback, submit, preview } = renderFeedback();

  await user.click(submit);

  const nameError = form.getByText('Enter a name.');
  const feedbackError = form.getByText('Enter your feedback.');
  expect(name.getAttribute('aria-invalid')).toBe('true');
  expect(feedback.getAttribute('aria-invalid')).toBe('true');
  expect(name.getAttribute('aria-describedby')).toBe(nameError.id);
  expect(feedback.getAttribute('aria-describedby').split(' ')).toContain(feedbackError.id);
  expect(form.getByRole('status').textContent).toContain('Feedback not submitted.');
  expect(document.activeElement).toBe(name);
  expect(within(preview).getByText('Not submitted')).not.toBeNull();
  expect(previewValues(preview)).toEqual([]);
});

/** Run 9acc1a4c19914789a69445414913926e, TASK-002, AC-002: errors focus and clear per field. */
/** Run 9acc1a4c19914789a69445414913926e, TASK-003, AC-004: rejects whitespace in either field. */
test('validates trimmed emptiness, focuses the first error and clears corrected fields', async () => {
  const { user, form, name, feedback, submit } = renderFeedback();
  const status = form.getByRole('status');

  expect(name.required).toBe(true);
  expect(feedback.required).toBe(true);
  await user.type(name, '   ');
  await user.type(feedback, '  \n  ');
  let errorAtFocus;
  name.addEventListener('focus', () => {
    const descriptionId = name.getAttribute('aria-describedby');
    errorAtFocus = document.getElementById(descriptionId)?.textContent;
  }, { once: true });
  await user.click(submit);

  const nameError = form.getByText('Enter a name.');
  const feedbackError = form.getByText('Enter your feedback.');
  expect(errorAtFocus).toBe('Enter a name.');
  expect(name.getAttribute('aria-invalid')).toBe('true');
  expect(feedback.getAttribute('aria-invalid')).toBe('true');
  expect(name.getAttribute('aria-describedby')).toBe(nameError.id);
  expect(feedback.getAttribute('aria-describedby').split(' ')).toContain(feedbackError.id);
  expect(status.textContent).toContain('Feedback not submitted.');
  expect(document.activeElement).toBe(name);

  await user.click(submit);
  expect(document.activeElement).toBe(name);

  await user.type(name, 'Test Employee');
  expect(form.queryByText('Enter a name.')).toBeNull();
  expect(name.hasAttribute('aria-invalid')).toBe(false);
  expect(feedback.getAttribute('aria-invalid')).toBe('true');
  await user.click(submit);
  expect(document.activeElement).toBe(feedback);

  await user.type(feedback, 'Synthetic feedback');
  expect(form.queryByText('Enter your feedback.')).toBeNull();
  expect(feedback.hasAttribute('aria-invalid')).toBe(false);
  expect(document.getElementById(feedback.getAttribute('aria-describedby')).textContent)
    .toContain('plain text');
  expect(screen.getByText('Not submitted')).not.toBeNull();
});

/** Run 9acc1a4c19914789a69445414913926e, TASK-002, AC-003: only a valid submit replaces text. */
/** Run 9acc1a4c19914789a69445414913926e, TASK-003, AC-004: confirms literal text on success. */
/** Run 9acc1a4c19914789a69445414913926e, TASK-003, AC-004: retains the last valid snapshot. */
test('previews original text literally and keeps the snapshot until the next valid submit', async () => {
  const { user, name, feedback, submit, preview } = renderFeedback();
  const status = within(preview).getByRole('status');
  const initialName = '  Test <b>Employee</b>  ';
  const initialFeedback = '  Synthetic first line\nSecond <em>QA note</em>  ';

  expect(within(preview).getByText('No feedback yet')).not.toBeNull();
  await user.type(name, initialName);
  await user.type(feedback, initialFeedback);
  expect(previewValues(preview)).toEqual([]);

  await user.click(submit);
  expect(within(preview).getByText('Submitted')).not.toBeNull();
  expect(status.textContent)
    .toBe('Feedback submitted. The plain-text preview is ready. Submission 1.');
  expect(previewValues(preview)).toEqual([initialName, initialFeedback]);
  expect(preview.querySelector('dd b, dd em')).toBeNull();

  await user.clear(name);
  await user.type(name, 'Replacement Test Employee');
  await user.clear(feedback);
  expect(previewValues(preview)).toEqual([initialName, initialFeedback]);
  await user.click(submit);
  expect(previewValues(preview)).toEqual([initialName, initialFeedback]);

  await user.type(feedback, 'Replacement synthetic feedback');
  expect(previewValues(preview)).toEqual([initialName, initialFeedback]);
  expect(status.textContent).toContain('Submission 1.');
  await user.click(submit);
  expect(within(preview).getByRole('status')).toBe(status);
  expect(status.textContent).toContain('Submission 2.');
  expect(previewValues(preview)).toEqual(['Replacement Test Employee', 'Replacement synthetic feedback']);

  await user.click(submit);
  expect(status.textContent).toContain('Submission 3.');
});
