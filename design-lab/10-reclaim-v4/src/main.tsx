// system.css first: it must come before every screen stylesheet (they load through App's imports).
import './styles/system.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { applyTheme, readTheme } from './theme';
import './styles/tokens.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/table.css';
import './styles/drawer.css';
import './styles/feedback.css';
import './styles/ask.css';
import './styles/home.css';
import './styles/motion.css'; // last: it sits over every screen's stylesheet
import './styles/responsive.css'; // after motion: narrower windows override the desktop grid

applyTheme(readTheme());

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
