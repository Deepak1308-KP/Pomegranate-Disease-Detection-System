import React, { useEffect } from 'react';
import { getTheme, setTheme, initTheme } from '../utils/theme';
import './ThemeToggle.css';

function ThemeToggle() {
  const [currentTheme, setCurrentTheme] = React.useState(getTheme());

  useEffect(() => {
    initTheme();
    setCurrentTheme(getTheme());
  }, []);

  const toggleTheme = () => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    setCurrentTheme(newTheme);
  };

  return (
    <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
      {currentTheme === 'light' ? '🌙' : '☀️'}
    </button>
  );
}

export default ThemeToggle;

