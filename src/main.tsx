import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { I18nProvider } from './i18n';
import { ProgressProvider } from './store/progress';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <ProgressProvider>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </ProgressProvider>
  </I18nProvider>,
);
