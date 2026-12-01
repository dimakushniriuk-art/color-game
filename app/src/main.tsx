import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import { LangProvider } from './i18n';
import { LangSwitcher } from './i18n/LangSwitcher';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <App />
      <LangSwitcher />
    </LangProvider>
  </StrictMode>,
);
