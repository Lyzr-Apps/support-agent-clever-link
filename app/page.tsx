'use client'

import { useState, useRef, useEffect } from 'react'
import { FiMessageCircle, FiSend, FiX, FiMinus } from 'react-icons/fi'
import { callAIAgent } from '@/utils/aiAgent'

// Type definitions
interface ChatMessage {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
}

// Customer Support Agent ID
const AGENT_ID = '6979aaf7a5d355f8aa4894a3'

// Typing Indicator Component
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 p-3">
      <div className="flex gap-1">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  )
}

// Format timestamp
function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

// Chat Bubble Component
function ChatBubble({
  message,
  isUser,
}: {
  message: ChatMessage
  isUser: boolean
}) {
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex gap-3 max-w-[280px] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar - only for agent */}
        {!isUser && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-green-100 flex items-center justify-center flex-shrink-0 border border-blue-200">
            <FiMessageCircle className="w-4 h-4 text-blue-600" />
          </div>
        )}

        {/* Message Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          {/* Main Message Bubble */}
          <div
            className={`px-4 py-2 rounded-2xl whitespace-pre-wrap break-words ${
              isUser
                ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-sm shadow-md'
                : 'bg-gray-100 text-gray-900 rounded-bl-sm shadow-sm'
            }`}
          >
            <p className="text-sm leading-relaxed">{message.content}</p>
          </div>

          {/* Timestamp */}
          <span className="text-xs text-gray-400 mt-1 px-1">{formatTime(message.timestamp)}</span>
        </div>
      </div>
    </div>
  )
}

// Main Chat Interface Component
function ChatInterface({
  isOpen,
  onClose,
  onMinimize,
}: {
  isOpen: boolean
  onClose: () => void
  onMinimize: () => void
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'agent',
      content: 'Hi! How can I help you today?',
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages, isLoading])

  // Auto-expand textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      const height = Math.min(textareaRef.current.scrollHeight, 96)
      textareaRef.current.style.height = `${height}px`
    }
  }, [inputValue])

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()

    const trimmedInput = inputValue.trim()
    if (!trimmedInput || trimmedInput.length > 500) return

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: trimmedInput,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    // Call agent API using aiAgent.ts utility
    setIsLoading(true)

    try {
      const response = await callAIAgent(trimmedInput, AGENT_ID)

      // Parse agent response based on actual response structure
      let agentContent = 'I encountered an error processing your request. Please try again.'

      if (response.success && response.response) {
        // The response field contains the actual agent response text
        agentContent = response.response
      } else if (response.error) {
        agentContent = `Error: ${response.error}`
      }

      const agentMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: agentContent,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, agentMessage])
    } catch (error) {
      console.error('Error calling agent:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: 'Sorry, I encountered a connection error. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(e as unknown as React.FormEvent)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed bottom-4 right-4 w-[400px] bg-white rounded-lg shadow-2xl flex flex-col h-[500px] z-50 border border-gray-200 animate-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <FiMessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Customer Support</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
              <p className="text-xs text-blue-50">Online</p>
            </div>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={onMinimize}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Minimize"
            aria-label="Minimize chat"
          >
            <FiMinus className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Close"
            aria-label="Close chat"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div
        ref={scrollAreaRef}
        className="flex-1 p-4 overflow-y-auto bg-gradient-to-b from-white to-gray-50"
        style={{ scrollBehavior: 'smooth' }}
      >
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} isUser={message.type === 'user'} />
        ))}
        {isLoading && (
          <div className="flex justify-start mb-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-green-100 flex items-center justify-center flex-shrink-0 border border-blue-200">
                <FiMessageCircle className="w-4 h-4 text-blue-600" />
              </div>
              <div className="bg-gray-100 text-gray-900 rounded-2xl rounded-bl-sm shadow-sm">
                <TypingIndicator />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-white rounded-b-lg">
        <form onSubmit={handleSendMessage} className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
              rows={1}
              maxLength={500}
              disabled={isLoading}
            />
            <div className="absolute bottom-2 right-2 text-xs text-gray-400">
              {inputValue.length}/500
            </div>
          </div>
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading || inputValue.length > 500}
            className="bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white h-10 w-10 rounded-lg flex items-center justify-center transition-all shadow-md hover:shadow-lg disabled:shadow-none"
            aria-label="Send message"
          >
            <FiSend className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  )
}

// Chat Widget Button Component
function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)

  const handleToggle = () => {
    setIsOpen(!isOpen)
    setShowTooltip(false)
  }

  const handleMinimize = () => {
    setIsOpen(false)
  }

  return (
    <>
      {/* Floating Chat Button */}
      <div className="fixed bottom-4 right-4 z-40">
        <div className="relative">
          {/* Tooltip */}
          {showTooltip && !isOpen && (
            <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-200">
              Chat with us
              <div className="absolute bottom-0 right-4 transform translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900" />
            </div>
          )}

          {/* Chat Button */}
          <button
            onClick={handleToggle}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-300 ${
              isOpen
                ? 'bg-gray-600 hover:bg-gray-700'
                : 'bg-gradient-to-br from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 animate-pulse'
            }`}
            title="Chat with us"
            aria-label="Open chat widget"
          >
            {isOpen ? (
              <FiX className="w-6 h-6 text-white" />
            ) : (
              <FiMessageCircle className="w-6 h-6 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Chat Interface */}
      <ChatInterface isOpen={isOpen} onClose={() => setIsOpen(false)} onMinimize={handleMinimize} />
    </>
  )
}

// Main Page Component
export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-4">
              Welcome to Support
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Need help? Click the chat button in the bottom right corner to talk with our AI-powered support assistant.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4">
                <FiMessageCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-lg">Fast Response</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Get instant answers to your questions from our AI-powered support agent.
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-lg">24/7 Available</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Our support assistant is always ready to help, day or night.
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-lg">Expert Knowledge</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Access comprehensive information about our products and services.
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-lg">Helpful Tips</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Receive personalized recommendations and tips for your inquiries.
              </p>
            </div>
          </div>

          {/* Example Questions */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
            <h2 className="font-semibold text-gray-900 mb-4 text-lg">Try These Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-gray-700 text-sm">How can I reset my password?</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-gray-700 text-sm">What is your refund policy?</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-gray-700 text-sm">How can I contact support?</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-gray-700 text-sm">Do you offer customer support?</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Widget */}
      <ChatWidget />
    </main>
  )
}
