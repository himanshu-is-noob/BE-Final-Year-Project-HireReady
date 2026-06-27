import { useEffect, useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';

/**
 * Custom hook for reliable Supabase data fetching with built-in error handling,
 * retry logic, loading states, and race condition prevention
 * 
 * @param {Function} queryFn - Async function that returns {data, error}
 * @param {Array} dependencies - Dependencies array to trigger refetch
 * @param {Object} options - Configuration options
 * @returns {Object} { data, loading, error, retry }
 */
export const useSupabaseQuery = (
  queryFn,
  dependencies = [],
  options = {}
) => {
  const {
    timeout = 10000, // 10 seconds
    maxRetries = 3,
    retryDelay = 1000, // exponential backoff applied
    showToast = true,
    initialData = null,
  } = options;

  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const abortControllerRef = useRef(null);
  const timeoutRef = useRef(null);

  const executeQuery = useCallback(async (isRetry = false) => {
    // Abort previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);

      // Create timeout promise
      const timeoutPromise = new Promise((_, reject) =>
        (timeoutRef.current = setTimeout(() => {
          reject(new Error('Request timeout - taking too long to fetch data'));
        }, timeout))
      );

      // Race between actual query and timeout
      const result = await Promise.race([queryFn(), timeoutPromise]);

      if (abortControllerRef.current?.signal.aborted) {
        return;
      }

      if (result.error) {
        throw new Error(result.error.message || 'Failed to fetch data');
      }

      setData(result.data);
      setError(null);
      setRetryCount(0);

      if (showToast && !isRetry) {
        toast.success('Data loaded successfully');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Query aborted');
        return;
      }

      console.error('Query error:', err);
      setError(err.message);
      setData(initialData);

      // Auto-retry with exponential backoff
      if (retryCount < maxRetries) {
        const backoffDelay = Math.min(retryDelay * Math.pow(2, retryCount), 5000);
        
        if (showToast) {
          toast.error(`Failed to load data. Retrying in ${backoffDelay / 1000}s...`);
        }

        timeoutRef.current = setTimeout(() => {
          setRetryCount(prev => prev + 1);
        }, backoffDelay);
      } else {
        if (showToast) {
          toast.error('Failed to load data after multiple attempts');
        }
      }
    } finally {
      setLoading(false);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }
  }, [queryFn, retryCount, maxRetries, retryDelay, showToast, timeout, initialData]);

  // Execute query on mount and when dependencies change
  useEffect(() => {
    executeQuery();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [...dependencies, retryCount, executeQuery]);

  const retry = useCallback(() => {
    setRetryCount(0);
    executeQuery(true);
  }, [executeQuery]);

  return { data, loading, error, retry };
};
