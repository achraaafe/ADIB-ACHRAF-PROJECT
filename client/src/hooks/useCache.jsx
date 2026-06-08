import { useState, useEffect, useCallback } from 'react'

// Simple in-memory cache (in production, use Redis or similar)
const cache = new Map()

export const useCache = (key, fetcher, options = {}) => {
  const {
    ttl = 5 * 60 * 1000, // 5 minutes default
    enabled = true,
    staleWhileRevalidate = false
  } = options

  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const isExpired = (timestamp) => {
    if (!timestamp) return true
    return Date.now() - timestamp > ttl
  }

  const fetch = useCallback(async (forceRefresh = false) => {
    if (!enabled) return

    const cached = cache.get(key)
    const shouldUseCache = cached && !forceRefresh && !isExpired(cached.timestamp)

    if (shouldUseCache) {
      setData(cached.data)
      setLastUpdated(cached.timestamp)
      
      if (staleWhileRevalidate && isExpired(cached.timestamp)) {
        // Return stale data while refreshing in background
        fetcher()
          .then(freshData => {
            cache.set(key, { data: freshData, timestamp: Date.now() })
            setData(freshData)
            setLastUpdated(Date.now())
          })
          .catch(err => console.error('Background refresh failed:', err))
      }
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const result = await fetcher()
      cache.set(key, { data: result, timestamp: Date.now() })
      setData(result)
      setLastUpdated(Date.now())
    } catch (err) {
      setError(err)
      if (cached) {
        // Return cached data on error if available
        setData(cached.data)
      }
    } finally {
      setIsLoading(false)
    }
  }, [key, fetcher, ttl, enabled, staleWhileRevalidate])

  const invalidate = useCallback(() => {
    cache.delete(key)
    setData(null)
    setLastUpdated(null)
  }, [key])

  const prefetch = useCallback(() => {
    if (!cache.has(key)) {
      fetch()
    }
  }, [key, fetch])

  useEffect(() => {
    fetch()
  }, [fetch])

  return {
    data,
    isLoading,
    error,
    lastUpdated,
    refresh: () => fetch(true),
    invalidate,
    prefetch
  }
}

// Cache utilities
export const cacheUtils = {
  get: (key) => cache.get(key),
  set: (key, value, ttl) => cache.set(key, { data: value, timestamp: Date.now() }),
  delete: (key) => cache.delete(key),
  clear: () => cache.clear(),
  has: (key) => cache.has(key),
  size: () => cache.size,
  keys: () => Array.from(cache.keys())
}

export default useCache
