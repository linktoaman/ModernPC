import { expect, test } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import App from '../src/App.jsx';

/** Run 9acc1a4c19914789a69445414913926e, TASK-002, AC-002: errors focus and clear per field. */
test('validates trimmed emptiness, focuses the first error and clears corrected fields', async () => {
  const user = userEvent.setup();
  render(<App />);

  const form = screen.getByRole('form', { name: 'Enter test feedback' });
  const name = within(form).getByRole('textbox', { name: 'Name' });
  const feedback = within(form).getByRole('textbox', { name: 'Feedback' });
  const submit = within(form).getByRole('button', { name: 'Submit feedback' });
  const status = within(form).getByRole('status');

  expect(name.required).toBe(true);
  expect(feedback.required).toBe(true);
  await user.type(name, '   ');
  let errorAtFocus;
  name.addEventListener('focus', () => {
    const descriptionId = name.getAttribute('aria-describedby');
    errorAtFocus = document.getElementById(descriptionId)?.textContent;
  }, { once: true });
  await user.click(submit);

  const nameError = within(form).getByText('Enter a name.');
  const feedbackError = within(form).getByText('Enter your feedback.');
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
  expect(within(form).queryByText('Enter a name.')).toBeNull();
  expect(name.hasAttribute('aria-invalid')).toBe(false);
  expect(feedback.getAttribute('aria-invalid')).toBe('true');
  await user.click(submit);
  expect(document.activeElement).toBe(feedback);

  await user.type(feedback, 'Synthetic feedback');
  expect(within(form).queryByText('Enter your feedback.')).toBeNull();
  expect(feedback.hasAttribute('aria-invalid')).toBe(false);
  expect(document.getElementById(feedback.getAttribute('aria-describedby')).textContent)
    .toContain('plain text');
  expect(screen.getByText('Not submitted')).not.toBeNull();
});

/** Run 9acc1a4c19914789a69445414913926e, TASK-002, AC-003: only a valid submit replaces text. */
test('previews original text literally and keeps the snapshot until the next valid submit', async () => {
  const user = userEvent.setup();
  render(<App />);

  const name = screen.getByRole('textbox', { name: 'Name' });
  const feedback = screen.getByRole('textbox', { name: 'Feedback' });
  const submit = screen.getByRole('button', { name: 'Submit feedback' });
  const preview = screen.getByRole('region', { name: 'Feedback preview' });
  const status = within(preview).getByRole('status');
  const initialName = '  Test <b>Employee</b>  ';
  const initialFeedback = '  Synthetic first line\nSecond <em>line</em>  ';
  const previewValues = () => Array.from(preview.querySelectorAll('dd'), (value) => value.textContent);

  expect(within(preview).getByText('No feedback yet')).not.toBeNull();
  await user.type(name, initialName);
  await user.type(feedback, initialFeedback);
  expect(previewValues()).toEqual([]);

  await user.click(submit);
  expect(within(preview).getByText('Submitted')).not.toBeNull();
  expect(status.textContent)
    .toBe('Feedback submitted. The plain-text preview is ready. Submission 1.');
  expect(previewValues()).toEqual([initialName, initialFeedback]);
  expect(preview.querySelector('dd b, dd em')).toBeNull();

  await user.clear(name);
  await user.type(name, 'Replacement Test Employee');
  await user.clear(feedback);
  expect(previewValues()).toEqual([initialName, initialFeedback]);
  await user.click(submit);
  expect(previewValues()).toEqual([initialName, initialFeedback]);

  await user.type(feedback, 'Replacement synthetic feedback');
  expect(previewValues()).toEqual([initialName, initialFeedback]);
  expect(status.textContent).toContain('Submission 1.');
  await user.click(submit);
  expect(within(preview).getByRole('status')).toBe(status);
  expect(status.textContent).toContain('Submission 2.');
  expect(previewValues()).toEqual(['Replacement Test Employee', 'Replacement synthetic feedback']);

  await user.click(submit);
  expect(status.textContent).toContain('Submission 3.');
});
