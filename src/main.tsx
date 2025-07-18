import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from './redux/store'
import { WarningProvider } from './components/ui/warning.tsx'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <WarningProvider>
        <App />
        </WarningProvider>
       
      </Provider>
    </BrowserRouter>
  </StrictMode>
);
