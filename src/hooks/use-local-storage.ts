
"use client";

import { useState, useEffect, useCallback } from 'react';

// A custom hook to synchronize state with localStorage.
// This version is designed to be safe for server-side rendering (SSR) frameworks like Next.js.
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {

  // This function reads the value from localStorage.
  // It's wrapped in useCallback to prevent re-creation on every render.
  const readValue = useCallback((): T => {
    // We can't access `window` on the server, so we return the initial value.
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      // Parse stored json or if none return initialValue
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
      return initialValue;
    }
  }, [initialValue, key]);

  // State to store our value.
  // We pass a function to useState so it only runs on the client, once.
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // The `setValue` function persists the new value to localStorage.
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      // Prevent build errors during server-side render
      if (typeof window == 'undefined') {
        console.warn(
          `Tried setting localStorage key “${key}” even though environment is not a client`
        );
      }

      try {
        // Allow value to be a function so we have same API as useState
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        // Save state
        setStoredValue(valueToStore);
        // Save to local storage
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        // We dispatch a custom event so other instances of the hook are notified
        window.dispatchEvent(new Event("local-storage"));

      } catch (error) {
        console.warn(`Error setting localStorage key “${key}”:`, error);
      }
    },
    [key, storedValue]
  );
  
  // This useEffect runs once on the client-side to read the initial value from localStorage.
  useEffect(() => {
    setStoredValue(readValue());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // This useEffect sets up a listener to sync changes across tabs.
  useEffect(() => {
    const handleStorageChange = () => {
      setStoredValue(readValue());
    };
    
    // Listen for changes to this key in localStorage
    window.addEventListener("storage", handleStorageChange);
    // Listen for our custom event
    window.addEventListener("local-storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("local-storage", handleStorageChange);
    };
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  return [storedValue, setValue];
}
