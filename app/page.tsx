'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, X, HelpCircle, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

// Type definitions
interface ChatMessage {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  answer?: string
  sources?: unknown[]
  helpful_tips?: string[]
  follow_up_suggestion?: string
}

interface AgentResponse {
  status: string
  result: {
    answer: string
    sources?: unknown[]
    helpful_tips?: string[]
    follow_up_suggestion?: string
  }
  metadata?: {
    agent_name?: string
    timestamp?: string
  }
}

const AGENT_ID = '6959101dc2dad05ba69ac210'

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
      <div className={`flex gap-3 max-w-xs lg:max-w-md ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        {!isUser && (
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <HelpCircle className="w-5 h-5 text-blue-600" />
          </div>
        )}

        {/* Message Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          {/* Main Message */}
          <div
            className={`px-4 py-2 rounded-lg ${
              isUser
                ? 'bg-blue-600 text-white rounded-br-none'
                : 'bg-gray-100 text-gray-900 rounded-bl-none'
            }`}
          >
            <p className="text-sm leading-relaxed">{message.content}</p>
          </div>

          {/* Agent Response Details */}
          {!isUser && message.answer && (
            <div className={`mt-2 ${isUser ? 'text-right' : 'text-left'}`}>
              {/* Sources */}
              {message.sources && message.sources.length > 0 && (
                <div className="mt-2 text-xs text-gray-600">
                  <p className="font-semibold mb-1">Sources:</p>
                  <ul className="space-y-1">
                    {message.sources.map((source, idx) => (
                      <li key={idx} className="text-blue-600 hover:underline">
                        {typeof source === 'string' ? source : JSON.stringify(source)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Helpful Tips */}
              {message.helpful_tips && message.helpful_tips.length > 0 && (
                <div className="mt-2 text-xs text-gray-600">
                  <p className="font-semibold mb-1">Tips:</p>
                  <ul className="space-y-1">
                    {message.helpful_tips.map((tip, idx) => (
                      <li key={idx} className="text-gray-700">
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Follow-up Suggestion */}
              {message.follow_up_suggestion && (
                <div className="mt-2">
                  <button className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-900 px-2 py-1 rounded transition-colors">
                    {message.follow_up_suggestion}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Timestamp */}
          <span className="text-xs text-gray-500 mt-1">{formatTime(message.timestamp)}</span>
        </div>
      </div>
    </div>
  )
}

// Main Chat Interface Component
function ChatInterface({
  isOpen,
  onClose,
  unreadCount,
}: {
  isOpen: boolean
  onClose: () => void
  unreadCount: number
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'agent',
      content: 'Hi! How can I help you today?',
      timestamp: new Date(Date.now() - 5 * 60000),
    },
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollAreaRef.current) {
      setTimeout(() => {
        const scrollContainer = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]')
        if (scrollContainer) {
          scrollContainer.scrollTop = scrollContainer.scrollHeight
        }
      }, 0)
    }
  }, [messages])

  // Auto-expand textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      const height = Math.min(textareaRef.current.scrollHeight, 96) // 4 lines max
      textareaRef.current.style.height = `${height}px`
    }
  }, [inputValue])

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()

    if (!inputValue.trim()) return

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    // Call agent API
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: AGENT_ID,
          message: userMessage.content,
        }),
      })

      const data = await response.json()

      // Parse agent response
      let agentMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: 'I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      }

      if (data.success && data.response) {
        const agentResponse: AgentResponse = data.response
        if (agentResponse.result) {
          agentMessage = {
            id: (Date.now() + 1).toString(),
            type: 'agent',
            content: agentResponse.result.answer || 'No response',
            answer: agentResponse.result.answer,
            sources: agentResponse.result.sources,
            helpful_tips: agentResponse.result.helpful_tips,
            follow_up_suggestion: agentResponse.result.follow_up_suggestion,
            timestamp: new Date(),
          }
        }
      } else if (data.raw_response) {
        agentMessage.content = data.raw_response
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

  function handleClearChat() {
    setMessages([
      {
        id: '1',
        type: 'agent',
        content: 'Hi! How can I help you today?',
        timestamp: new Date(),
      },
    ])
  }

  if (!isOpen) return null

  return (
    <div className="fixed bottom-20 right-4 w-96 bg-white rounded-lg shadow-2xl flex flex-col h-96 md:h-[600px] z-50 border border-gray-200">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Customer Support</h3>
          <p className="text-xs text-blue-100">Online</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleClearChat}
            className="p-2 hover:bg-blue-700 rounded transition-colors"
            title="Clear chat"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-blue-700 rounded transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} isUser={message.type === 'user'} />
        ))}
        {isLoading && (
          <div className="flex justify-start mb-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <HelpCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div className="bg-gray-100 text-gray-900 rounded-lg rounded-bl-none">
                <TypingIndicator />
              </div>
            </div>
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-lg">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your question..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={1}
          />
          <Button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white h-10 w-10 p-0 rounded-lg flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}

// Chat Widget Button Component
function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-4 right-4 z-40 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all transform ${
          isOpen
            ? 'scale-90 bg-gray-600 hover:bg-gray-700'
            : 'bg-blue-600 hover:bg-blue-700 animate-pulse'
        }`}
        title="Open chat"
      >
        <HelpCircle className="w-6 h-6 text-white" />
        {unreadCount > 0 && !isOpen && (
          <Badge className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
            {unreadCount}
          </Badge>
        )}
      </button>

      {/* Chat Interface */}
      <ChatInterface isOpen={isOpen} onClose={() => setIsOpen(false)} unreadCount={unreadCount} />
    </>
  )
}

// Main Page Component
export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-lg shadow-lg p-8 md:p-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Support</h1>
          <p className="text-lg text-gray-600 mb-8">
            Need help? Click the chat button in the bottom right corner to talk with our support team.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-gray-900 mb-2">Fast Response</h3>
              <p className="text-gray-600 text-sm">
                Get instant answers to your questions from our AI-powered support agent.
              </p>
            </div>

            <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-gray-900 mb-2">24/7 Available</h3>
              <p className="text-gray-600 text-sm">
                Our support team is always ready to help, day or night.
              </p>
            </div>

            <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-gray-900 mb-2">Expert Knowledge</h3>
              <p className="text-gray-600 text-sm">
                Access comprehensive information about our products and services.
              </p>
            </div>

            <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-gray-900 mb-2">Helpful Tips</h3>
              <p className="text-gray-600 text-sm">
                Receive personalized recommendations and tips for your inquiries.
              </p>
            </div>
          </div>

          <div className="mt-12 p-6 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="font-semibold text-gray-900 mb-4">Try These Questions</h2>
            <div className="space-y-2">
              <p className="text-gray-700">• How do I track my order?</p>
              <p className="text-gray-700">• What is your refund policy?</p>
              <p className="text-gray-700">• How can I contact support?</p>
              <p className="text-gray-700">• Do you offer customer support?</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Widget */}
      <ChatWidget />
    </main>
  )
}
