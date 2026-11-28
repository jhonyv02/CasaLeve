import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {CloudGate} from './components/CloudGate';
import './index.css';
import {initializePwa} from './core/pwaRuntime';

initializePwa(import.meta.env.PROD);

createRoot(document.getElementById('root')!).render(new URLSearchParams(window.location.search).get('demo')==='1'?<App />:<CloudGate />);
