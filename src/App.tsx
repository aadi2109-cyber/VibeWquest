import { useEffect } from 'react';
import { Desktop } from './components/Desktop';
import { useSettingsStore } from './stores/settingsStore';

function App() {
  const theme = useSettingsStore(state => state.theme);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className={`w-screen h-screen overflow-hidden font-sans ${theme}`}>
      <Desktop />
    </div>
  );
}

export default App;
