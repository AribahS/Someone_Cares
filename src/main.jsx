import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CompanionProvider } from './context/CompanionContext';
import { OutfitProvider } from './context/OutfitContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <CompanionProvider>
          <OutfitProvider>
            <App />
          </OutfitProvider>
        </CompanionProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
