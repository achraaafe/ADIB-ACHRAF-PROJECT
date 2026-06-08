import { Component } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, RefreshCw, Home, Bug, Copy, X } from 'lucide-react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      retryCount: 0,
      maxRetries: 3
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    })
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    // Log error to monitoring service if available
    if (window.fetch && process.env.NODE_ENV === 'production') {
      fetch('/api/monitor/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: error.toString(),
          stack: error.stack,
          componentStack: errorInfo.componentStack,
          timestamp: new Date().toISOString(),
          url: window.location.href,
          userAgent: navigator.userAgent
        })
      }).catch(console.error)
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, retryCount: 0 })
  }

  handleRetry = () => {
    if (this.state.retryCount < this.state.maxRetries) {
      this.setState(prevState => ({ 
        hasError: false, 
        error: null, 
        errorInfo: null,
        retryCount: prevState.retryCount + 1
      }))
    }
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  handleCopyError = () => {
    const errorText = `
Error: ${this.state.error?.toString()}
Stack: ${this.state.error?.stack}
Component Stack: ${this.state.errorInfo?.componentStack}
Timestamp: ${new Date().toISOString()}
URL: ${window.location.href}
    `.trim()
    
    navigator.clipboard.writeText(errorText).then(() => {
      alert('Error details copied to clipboard')
    }).catch(err => {
      console.error('Failed to copy error:', err)
    })
  }

  render() {
    if (this.state.hasError) {
      const { fallback, showDetails = true, showRetry = true, showHome = true } = this.props
      const canRetry = this.state.retryCount < this.state.maxRetries

      if (fallback) {
        return fallback({
          error: this.state.error,
          errorInfo: this.state.errorInfo,
          retry: this.handleRetry,
          reset: this.handleReset,
          goHome: this.handleGoHome,
          retryCount: this.state.retryCount
        })
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-2xl"
          >
            <div className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-3xl p-8 backdrop-blur-xl">
              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                className="flex justify-center mb-6"
              >
                <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center">
                  <AlertCircle className="w-10 h-10 text-red-500" />
                </div>
              </motion.div>

              {/* Title */}
              <h2 className="text-3xl font-bold text-white text-center mb-3">
                Oops! Something went wrong
              </h2>

              {/* Description */}
              <p className="text-gray-400 text-center mb-6">
                An unexpected error occurred. We've been notified and are working to fix it.
              </p>

              {/* Retry Count */}
              {this.state.retryCount > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center mb-4"
                >
                  <span className="text-sm text-yellow-400">
                    Retry attempt {this.state.retryCount} of {this.state.maxRetries}
                  </span>
                </motion.div>
              )}

              {/* Error Details */}
              <AnimatePresence>
                {showDetails && this.state.error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-6"
                  >
                    <details className="bg-gray-800/50 rounded-xl overflow-hidden">
                      <summary className="flex items-center justify-between p-4 cursor-pointer text-red-400 hover:text-red-300 transition-colors">
                        <span className="flex items-center gap-2">
                          <Bug className="w-4 h-4" />
                          Error details
                        </span>
                        <X className="w-4 h-4" />
                      </summary>
                      <div className="p-4 pt-0">
                        <pre className="mt-4 text-xs text-gray-400 bg-gray-900/50 p-4 rounded-lg overflow-auto max-h-64">
                          {this.state.error.toString()}
                          {this.state.error.stack && (
                            <div className="mt-2 text-gray-500">
                              {this.state.error.stack}
                            </div>
                          )}
                        </pre>
                      </div>
                    </details>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {showRetry && canRetry && (
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    onClick={this.handleRetry}
                    className="inline-flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl transition-all hover:scale-105"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Try Again
                  </motion.button>
                )}
                
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  onClick={this.handleReset}
                  className="inline-flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-xl transition-all hover:scale-105"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset
                </motion.button>

                {showHome && (
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    onClick={this.handleGoHome}
                    className="inline-flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-xl transition-all hover:scale-105"
                  >
                    <Home className="w-4 h-4" />
                    Go Home
                  </motion.button>
                )}

                {showDetails && (
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    onClick={this.handleCopyError}
                    className="inline-flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-xl transition-all hover:scale-105"
                    title="Copy error details"
                  >
                    <Copy className="w-4 h-4" />
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
