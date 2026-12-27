import './styles';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { startAnalytics } from './utils/analytics';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
// The production build ships ready-made HTML, so there is something to read before any script runs.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
startAnalytics();
