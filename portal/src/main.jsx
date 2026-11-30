import React from 'react';
import { createRoot } from 'react-dom/client';

function Portal() {
  return (
    <main>
      <h1>QA Feedback Portal</h1>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Portal />
  </React.StrictMode>,
);
