import { useState, useEffect } from 'react';

interface LocalStorageOptions {
  expiryInMinutes?: number;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options?: LocalStorageOptions
): [T, (value: T | ((val: T) => T)) => void, () => void] {
  // Get stored value with expiry check
  const getStoredValue = (): T => {
    try {
      const item = window.localStorage.getItem(key);
      if (!item) {
        return initialValue;
      }

      const parsedItem = JSON.parse(item);

      // Check for expiry if specified
      if (options?.expiryInMinutes) {
        const now = new Date().getTime();
        if (parsedItem.expiry && now > parsedItem.expiry) {
          window.localStorage.removeItem(key);
          return initialValue;
        }
        return parsedItem.value;
      }

      return parsedItem;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  };

  const [storedValue, setStoredValue] = useState<T>(getStoredValue);

  // Return a wrapped version of useState's setter function that persists the new value to localStorage
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;

      // Save state
      setStoredValue(valueToStore);

      // Save to localStorage
      if (options?.expiryInMinutes) {
        const now = new Date().getTime();
        const expiry = now + options.expiryInMinutes * 60 * 1000;
        window.localStorage.setItem(key, JSON.stringify({
          value: valueToStore,
          expiry
        }));
      } else {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Function to remove the item from localStorage
  const removeValue = () => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  };

  // Sync with localStorage changes across tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          const parsedItem = JSON.parse(e.newValue);

          if (options?.expiryInMinutes) {
            const now = new Date().getTime();
            if (parsedItem.expiry && now > parsedItem.expiry) {
              setStoredValue(initialValue);
            } else {
              setStoredValue(parsedItem.value);
            }
          } else {
            setStoredValue(parsedItem);
          }
        } catch (error) {
          console.warn(`Error parsing localStorage change for key "${key}":`, error);
          setStoredValue(initialValue);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, initialValue, options?.expiryInMinutes]);

  return [storedValue, setValue, removeValue];
}