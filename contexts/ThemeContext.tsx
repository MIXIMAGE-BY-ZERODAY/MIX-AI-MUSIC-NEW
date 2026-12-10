
import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserPreferences } from '../types';

interface ThemeContextType {
  theme: UserPreferences['theme'];
  fontSize: UserPreferences['fontSize'];
  setTheme: (theme: UserPreferences['theme']) => void;
  setFontSize: (size: UserPreferences['fontSize']) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<UserPreferences['theme']>(() => {
    try {
      return (localStorage.getItem('theme') as UserPreferences['theme']) || 'dark';
    } catch (e) {
      return 'dark';
    }
  });
  const [fontSize, setFontSizeState] = useState<UserPreferences['fontSize']>(() => {
    try {
      return (localStorage.getItem('fontSize') as UserPreferences['fontSize']) || 'medium';
    } catch (e) {
      return 'medium';
    }
  });

  const setTheme = (newTheme: UserPreferences['theme']) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem('theme', newTheme);
    } catch (e) {}
  };

  const setFontSize = (newSize: UserPreferences['fontSize']) => {
    setFontSizeState(newSize);
    try {
      localStorage.setItem('fontSize', newSize);
    } catch (e) {}
  };

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('theme-dark', 'theme-light', 'theme-emerald', 'theme-sunset');
    root.classList.add(`theme-${theme}`);
    
    root.style.fontSize = fontSize === 'small' ? '14px' : fontSize === 'large' ? '18px' : '16px';
  }, [theme, fontSize]);

  return (
    <ThemeContext.Provider value={{ theme, fontSize, setTheme, setFontSize }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
