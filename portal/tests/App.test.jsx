import { expect, test } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import App from '../src/App.jsx';

/** Run 9acc1a4c19914789a69445414913926e, TASK-001, AC-001: skip reaches main and form fields. */
test('lets keyboard users bypass the header and reach the form', async () => {
  const user = userEvent.setup();
  render(<App />);

  const skipLink = screen.getByRole('link', { name: 'Skip to content' });
  const main = screen.getByRole('main');
  const form = within(main).getByRole('form', { name: 'Enter test feedback' });

  expect(skipLink.hash).toBe(`#${main.id}`);
  await user.tab();
  expect(document.activeElement).toBe(skipLink);
  await user.keyboard('{Enter}');
  expect(document.activeElement).toBe(main);
  await user.tab();
  expect(document.activeElement).toBe(within(form).getByRole('textbox', { name: 'Name' }));
  await user.tab();
  expect(document.activeElement).toBe(within(form).getByRole('textbox', { name: 'Feedback' }));
});

/** Run 9acc1a4c19914789a69445414913926e, TASK-001, AC-001: navigation and theme accept tab focus. */
test('exposes the active feedback link and a keyboard-operable theme control', async () => {
  const user = userEvent.setup();
  render(<App />);

  const navigation = screen.getByRole('navigation', { name: 'Workspace' });
  const feedbackLink = within(navigation).getByRole('link', { name: 'Feedback form' });
  const theme = screen.getByRole('button', { name: 'Dark mode' });

  expect(within(navigation).getAllByRole('link')).toEqual([feedbackLink]);
  expect(feedbackLink.hash).toBe('#feedback');
  expect(document.getElementById('feedback')).not.toBeNull();
  expect(feedbackLink.getAttribute('aria-current')).toBe('location');
  expect(theme.getAttribute('aria-pressed')).toBe('false');
  expect(theme.title).toBe('Switch to dark theme');

  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(feedbackLink);
  await user.tab();
  expect(document.activeElement).toBe(theme);
  await user.keyboard(' ');
  expect(screen.getByRole('button', { name: 'Dark mode' })).toBe(theme);
  expect(theme.getAttribute('aria-pressed')).toBe('true');
  expect(theme.title).toBe('Switch to light theme');
  await user.keyboard('{Enter}');
  expect(screen.getByRole('button', { name: 'Dark mode' })).toBe(theme);
  expect(theme.getAttribute('aria-pressed')).toBe('false');
  expect(theme.title).toBe('Switch to dark theme');
});
