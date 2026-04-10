import './index.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app'; // Asegúrate que el archivo se llame app.tsx (minúscula)

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}