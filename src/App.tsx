import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { StageDisplay } from './components/StageDisplay';

function getRoute(): 'stage' | 'admin' {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (
    path.startsWith('/stage/admin') ||
    path.startsWith('/admin') ||
    hash.startsWith('#/admin') ||
    hash.startsWith('#/stage/admin')
  ) {
    return 'admin';
  }
  return 'stage';
}

export function App() {
  const [route, setRoute] = useState<'stage' | 'admin'>(getRoute);

  useEffect(() => {
    const syncRoute = () => setRoute(getRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  return route === 'admin' ? <AdminDashboard /> : <StageDisplay />;
}

export default App;
