import { lazy, Suspense } from 'react'
import { PageSkeleton } from '../components/ui/LoadingSkeleton'

// Code splitting utilities for lazy loading components
export const lazyLoad = (importFn, fallback = PageSkeleton) => {
  const LazyComponent = lazy(importFn)
  
  return (props) => (
    <Suspense fallback={<fallback />}>
      <LazyComponent {...props} />
    </Suspense>
  )
}

// Preload a component
export const preloadComponent = (importFn) => {
  const componentPromise = importFn()
  componentPromise.catch(() => {})
  return componentPromise
}

// Lazy load pages with error boundary
export const lazyPage = (importFn) => {
  return lazyLoad(importFn)
}

export default {
  lazyLoad,
  preloadComponent,
  lazyPage
}
