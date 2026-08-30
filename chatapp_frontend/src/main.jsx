import { BrowserRouter } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import './styles/globals.css';
import App from './App';
import { SessionProvider } from './context/SessionContext';
import { SocketProvider } from './context/SocketContext';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <SessionProvider>
      <SocketProvider>
        <App />
      </SocketProvider>
    </SessionProvider>
  </BrowserRouter>
);
