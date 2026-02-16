'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';

interface AccessibilityContextType {
  fontSize: number;
  setFontSize: (size: number) => void;
  lineHeight: number;
  setLineHeight: (height: number) => void;
  isDyslexicFont: boolean;
  toggleDyslexicFont: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isMobile = useIsMobile();
  const [fontSize, setFontSize] = useState(isMobile ? 0.9 : 1);
  const [lineHeight, setLineHeight] = useState(1.6);
  const [isDyslexicFont, setIsDyslexicFont] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Apply font family class to body
    document.body.classList.remove('font-body', 'font-mono');
    document.body.classList.add(isDyslexicFont ? 'font-mono' : 'font-body');
    
    // Create or update a style tag for dynamic styles
    let styleEl = document.getElementById('accessibility-styles');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'accessibility-styles';
      document.head.appendChild(styleEl);
    }
    styleEl.innerHTML = `:root { --global-font-size: ${fontSize}rem; --global-line-height: ${lineHeight}; }`;

  }, [fontSize, lineHeight, isDyslexicFont]);
  
  // Adjust base font size for mobile
  useEffect(() => {
    setFontSize(isMobile ? 0.9 : 1);
  }, [isMobile]);

  const toggleDyslexicFont = () => {
    setIsDyslexicFont(prev => !prev);
  };

  return (
    <AccessibilityContext.Provider value={{
      fontSize,
      setFontSize,
      lineHeight,
      setLineHeight,
      isDyslexicFont,
      toggleDyslexicFont
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};
