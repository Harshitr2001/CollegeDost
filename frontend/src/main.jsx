import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import { ChakraProvider } from '@chakra-ui/react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import { App } from './App.jsx';
import { onUnauthorized } from './api/client.js';
import { store } from './store/index.js';
import { loadSession, sessionEnded } from './store/sessionSlice.js';
import { system } from './theme.js';

onUnauthorized(() => store.dispatch(sessionEnded()));
store.dispatch(loadSession());

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <ChakraProvider value={system}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ChakraProvider>
  </Provider>
);
