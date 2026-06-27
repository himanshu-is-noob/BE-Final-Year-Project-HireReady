import { useEffect, useRef } from 'react';

/**
 * Custom hook that triggers a callback when the page becomes visible
 * Useful for refreshing data after the user returns from inactivity
 * 
 * @param {Function} callback - Function to call when page becomes visible
 * @param {Array} dependencies - Dependencies array for callback
 */
export const usePageVisibility = (callback, dependencies = []) => {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, dependencies);

  useEffect(() => {
    // Handle visibility change (when tab becomes visible)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('Page became visible, refreshing data...');
        callbackRef.current();
      }
    };

    // Handle window focus
    const handleWindowFocus = () => {
      console.log('Window got focus, refreshing data...');
      callbackRef.current();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, []);
};
