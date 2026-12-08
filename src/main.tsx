import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/public-sans/wght.css';
import '@fontsource-variable/source-serif-4/wght.css';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import 'katex/dist/katex.min.css';
import './styles.css';
import { App } from './App';
import { watchOtherTabs } from './lib/storage';

watchOtherTabs();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
