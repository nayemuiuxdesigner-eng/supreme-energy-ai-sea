import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// global styles first so component-level CSS can override them
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import { AppProvider } from './app/store';
import { ToastProvider } from './components/ui/Toast';
import App from './App';
// Enterprise refinement last, so it applies on top of every page/component stylesheet
import './styles/enterprise.css';
import './styles/reference.css';
// Official Supreme Energy design system (design-system.md) — final layer
import './styles/design-system.css';
// Phone layout and the mobile navigation drawer; nothing in it applies at 1280px and wider
import './styles/mobile.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
);
