import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { CreditsProvider } from './contexts/CreditsContext';
import { TranslationProvider } from './contexts/TranslationContext';
import { UIProvider } from './contexts/UIContext';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TranslationProvider>
      <CreditsProvider>
        <UIProvider>
          <App />
        </UIProvider>
      </CreditsProvider>
    </TranslationProvider>
  </StrictMode>,
);
