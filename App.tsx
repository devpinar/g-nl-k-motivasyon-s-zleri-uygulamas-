
import React, { useState, useEffect, useMemo } from 'react';
import { QUOTES, LIGHT_GRADIENTS, DARK_GRADIENTS } from './constants';
import { Quote, Gradient } from './types';

const getInitialTheme = (): 'light' | 'dark' => {
  if (typeof window !== 'undefined' && window.localStorage) {
    const storedPrefs = window.localStorage.getItem('theme');
    if (storedPrefs === 'light' || storedPrefs === 'dark') {
      return storedPrefs;
    }
  }
  const hour = new Date().getHours();
  // Dark mode from 8 PM to 6 AM
  return (hour >= 20 || hour < 6) ? 'dark' : 'light';
};


const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  
  // currentData holds the quote and gradient currently on screen
  const [currentData, setCurrentData] = useState<{ quote: Quote; gradient: Gradient } | null>(null);
  
  // Tracks indices of quotes that have been shown to avoid repeats
  const [seenQuoteIndices, setSeenQuoteIndices] = useState<Set<number>>(new Set());

  // Controls the fade-in/out animation state
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Generates a consistent index for the day to get the initial quote
  const dayIndex = useMemo(() => {
    const today = new Date();
    return Math.floor(today.getTime() / (1000 * 60 * 60 * 24));
  }, []);

  // Effect to apply theme class to <html> and save preference
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  // Effect to set the initial daily data on first load or theme change
  useEffect(() => {
    const quoteIndex = dayIndex % QUOTES.length;
    const selectedQuote = QUOTES[quoteIndex];

    const gradients = theme === 'dark' ? DARK_GRADIENTS : LIGHT_GRADIENTS;
    const gradientIndex = dayIndex % gradients.length;
    const selectedGradient = gradients[gradientIndex];

    setCurrentData({
      quote: selectedQuote,
      gradient: selectedGradient,
    });
    setSeenQuoteIndices(new Set([quoteIndex]));
    
    document.title = `Today's Quote | ${selectedQuote.text.substring(0, 20)}...`;

    // Trigger the initial fade-in animation
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, [dayIndex, theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  /**
   * Handles the logic for showing a new, unseen quote.
   */
  const showNewQuote = () => {
    // Do nothing if all quotes have already been seen
    if (seenQuoteIndices.size >= QUOTES.length) {
      return;
    }

    // Trigger the fade-out animation
    setIsLoaded(false);

    // Wait for the fade-out animation to complete before updating the content
    setTimeout(() => {
      // Find a new, unseen quote
      const availableQuoteIndices = QUOTES.map((_, i) => i).filter(i => !seenQuoteIndices.has(i));
      const newQuoteIndex = availableQuoteIndices[Math.floor(Math.random() * availableQuoteIndices.length)];
      const newQuote = QUOTES[newQuoteIndex];

      // Find a new, random gradient for variety
      const gradients = theme === 'dark' ? DARK_GRADIENTS : LIGHT_GRADIENTS;
      const newGradientIndex = Math.floor(Math.random() * gradients.length);
      const newGradient = gradients[newGradientIndex];

      // Update the current data with the new quote and gradient
      setCurrentData({
        quote: newQuote,
        gradient: newGradient,
      });

      // Add the new quote's index to the set of seen quotes
      setSeenQuoteIndices(prev => new Set(prev).add(newQuoteIndex));

      // Trigger the fade-in animation for the new content
      setIsLoaded(true);
    }, 750); // This duration should match the CSS transition duration
  };

  const allQuotesSeen = seenQuoteIndices.size >= QUOTES.length;

  return (
    <main className={`relative w-full h-screen flex flex-col items-center justify-center p-4 transition-all duration-1000 bg-gradient-to-br ${currentData ? `${currentData.gradient.from} ${currentData.gradient.to}` : 'from-gray-100 to-gray-200'}`}>
      
      <button
        onClick={toggleTheme}
        className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/10 dark:bg-white/10 text-slate-700 dark:text-slate-200 backdrop-blur-sm hover:bg-black/20 dark:hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        {theme === 'light' ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        )}
      </button>

      <section className={`w-full max-w-4xl transition-all duration-700 ease-in-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-5'}`}>
          <div className="bg-white/70 dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-12 text-center">
              {currentData && (
                  <blockquote>
                      <p className="text-3xl md:text-5xl font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                          &ldquo;{currentData.quote.text}&rdquo;
                      </p>
                      {currentData.quote.author && (
                          <footer className="mt-6">
                              <cite className="text-lg md:text-xl text-slate-600 dark:text-slate-400 not-italic">
                                  &mdash; {currentData.quote.author}
                              </cite>
                          </footer>
                      )}
                  </blockquote>
              )}
          </div>
      </section>

      <div className="absolute bottom-10 md:bottom-12 text-center z-10">
        <button
          onClick={showNewQuote}
          disabled={allQuotesSeen}
          className="bg-white/80 dark:bg-slate-700/80 text-slate-800 dark:text-slate-100 font-semibold px-8 py-4 rounded-full shadow-lg backdrop-blur-sm transform hover:scale-105 transition-all duration-300 ease-out focus:outline-none focus:ring-2 focus:ring-offset-4 focus:ring-offset-transparent focus:ring-white/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
          aria-label="Show another quote"
        >
          {allQuotesSeen ? "Bugünkü tüm sözleri gördünüz" : "Başka Söz Göster"}
        </button>
      </div>

    </main>
  );
};

export default App;
