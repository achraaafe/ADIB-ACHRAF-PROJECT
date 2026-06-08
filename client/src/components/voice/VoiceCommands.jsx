import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Volume2, VolumeX, Settings, Command, Zap, HelpCircle } from 'lucide-react'

const VoiceCommands = ({ onCommand, commands }) => {
  const [isListening, setIsListening] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [lastCommand, setLastCommand] = useState(null)
  const [showHelp, setShowHelp] = useState(false)
  const recognitionRef = useRef(null)

  useEffect(() => {
    // Check for Web Speech API support
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = 'en-US'

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
            processCommand(transcript.toLowerCase())
          } else {
            interimTranscript += transcript
          }
        }

        setTranscript(finalTranscript || interimTranscript)
      }

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        if (isListening) {
          recognitionRef.current.start()
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [isListening])

  const processCommand = (text) => {
    // Check if the transcript matches any command
    const matchedCommand = commands.find(cmd => 
      text.includes(cmd.phrase.toLowerCase())
    )

    if (matchedCommand) {
      setLastCommand(matchedCommand)
      if (onCommand) {
        onCommand(matchedCommand.action, matchedCommand.params)
      }
    }
  }

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  const defaultCommands = [
    { phrase: 'go to dashboard', action: 'navigate', params: { route: '/dashboard' }, description: 'Navigate to dashboard' },
    { phrase: 'go to settings', action: 'navigate', params: { route: '/settings' }, description: 'Navigate to settings' },
    { phrase: 'go to profile', action: 'navigate', params: { route: '/profile' }, description: 'Navigate to profile' },
    { phrase: 'show help', action: 'showHelp', params: {}, description: 'Show help menu' },
    { phrase: 'hide help', action: 'hideHelp', params: {}, description: 'Hide help menu' },
    { phrase: 'toggle theme', action: 'toggleTheme', params: {}, description: 'Toggle dark/light theme' },
    { phrase: 'search', action: 'search', params: {}, description: 'Start search' },
    { phrase: 'logout', action: 'logout', params: {}, description: 'Logout' }
  ]

  const allCommands = commands || defaultCommands

  return (
    <div className="relative">
      {/* Voice Command Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleListening}
        className={`relative w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
          isListening 
            ? 'bg-red-500/20 border-red-500/50 animate-pulse' 
            : 'bg-gray-800 border-gray-700 hover:bg-gray-700'
        } border`}
      >
        {isListening ? (
          <MicOff className="w-5 h-5 text-red-400" />
        ) : (
          <Mic className="w-5 h-5 text-gray-400" />
        )}
        
        {isListening && (
          <motion.div
            className="absolute inset-0 rounded-xl bg-red-500/30"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
      </motion.button>

      {/* Transcript Display */}
      <AnimatePresence>
        {isListening && transcript && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-4 px-4 py-2 bg-gray-800/95 backdrop-blur-lg border border-gray-700 rounded-xl whitespace-nowrap"
          >
            <p className="text-white text-sm">{transcript}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Last Command Feedback */}
      <AnimatePresence>
        {lastCommand && !isListening && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-4 px-4 py-2 bg-green-500/20 backdrop-blur-lg border border-green-500/30 rounded-xl whitespace-nowrap"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-green-400" />
              <p className="text-white text-sm">{lastCommand.description}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help Panel */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute bottom-full right-0 mb-4 w-80 bg-gray-800/95 backdrop-blur-lg border border-gray-700 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Voice Commands</h3>
              <button
                onClick={() => setShowHelp(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              {allCommands.map((cmd, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-900/50 rounded-xl">
                  <Command className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-white font-medium text-sm">{cmd.phrase}</p>
                    <p className="text-gray-400 text-xs">{cmd.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <HelpCircle className="w-4 h-4" />
                <span>Click the microphone to start listening</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowHelp(!showHelp)}
        className="absolute -right-12 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700 flex items-center justify-center"
      >
        <Settings className="w-4 h-4 text-gray-400" />
      </motion.button>
    </div>
  )
}

export default VoiceCommands
