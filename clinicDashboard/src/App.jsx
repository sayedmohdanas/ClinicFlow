import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AppRoutes } from './routes';

function App() {
  const theme = useSelector((state) => state.auth.theme);

  // Synchronize dynamic dark/light HSL stylesheets to document head
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
