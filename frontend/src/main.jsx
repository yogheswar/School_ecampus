import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import App from './App';
import './index.css';

// Ensure clean light mode on root element
if (typeof document !== 'undefined') {
  document.documentElement.classList.remove('dark');
  document.documentElement.removeAttribute('data-theme');
  try {
    localStorage.removeItem('ecampus-theme');
    localStorage.removeItem('ecampus_theme');
  } catch {
    // ignore
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
