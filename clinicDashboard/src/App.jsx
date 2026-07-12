import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AppRoutes } from './routes';
import GlobalErrorBoundary from './components/GlobalErrorBoundary';

function App() {
  const theme = useSelector((state) => state.auth.theme);

  // Synchronize dynamic dark/light HSL stylesheets to document head
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <GlobalErrorBoundary>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </GlobalErrorBoundary>
  );
}

export default App;
