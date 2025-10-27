'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Send, Moon, Sun, ThumbsUp, ThumbsDown } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface FeedbackState {
  [messageId: string]: 'helpful' | 'not-helpful' | null
}

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackState>({})
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          agent_id: '68ff095687247aa9b38ca29c'
        })
      })

      const data = await res.json()

      if (data.success) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: typeof data.response === 'string'
            ? data.response
            : data.response?.response
            ?? data.response?.result
            ?? 'No response available',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, assistantMessage])
      } else {
        throw new Error(data.error || 'Failed to get response')
      }
    } catch (err) {
      console.error(err)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  function handleFeedback(messageId: string, type: 'helpful' | 'not-helpful') {
    setFeedback(prev => ({
      ...prev,
      [messageId]: prev[messageId] === type ? null : type
    }))
  }

  function formatTime(date: Date) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800'
        : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'
    }`}>
      <div className="container mx-auto px-4 py-8 h-screen flex flex-col max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              CDO Knowledge Agent
            </h1>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Ask me anything about the Chief Data Officer role
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Sun className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-yellow-500'}`} />
            <Switch
              checked={darkMode}
              onCheckedChange={setDarkMode}
              aria-label="Toggle dark mode"
            />
            <Moon className={`w-4 h-4 ${darkMode ? 'text-blue-400' : 'text-gray-400'}`} />
          </div>
        </div>

        {/* Chat Window */}
        <Card className={`flex-1 mb-4 overflow-hidden backdrop-blur-xl border-2 transition-colors ${
          darkMode
            ? 'bg-gray-800/40 border-gray-700/50'
            : 'bg-white/60 border-white/80'
        }`}>
          <ScrollArea className="h-full p-6" ref={scrollRef}>
            {messages.length === 0 && !loading && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className={`text-6xl mb-4 ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}>
                    💼
                  </div>
                  <h2 className={`text-xl font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Welcome to CDO Knowledge Agent
                  </h2>
                  <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Start by asking a question about the Chief Data Officer role
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] md:max-w-[70%] ${message.role === 'assistant' ? 'relative group' : ''}`}>
                    <div
                      className={`rounded-2xl px-4 py-3 backdrop-blur-sm transition-colors ${
                        message.role === 'user'
                          ? darkMode
                            ? 'bg-blue-600 text-white'
                            : 'bg-blue-500 text-white'
                          : darkMode
                          ? 'bg-gray-700/60 text-gray-100 border border-gray-600/50'
                          : 'bg-white/80 text-gray-900 border border-gray-200/80'
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words">{message.content}</div>
                      <div className={`text-xs mt-2 ${
                        message.role === 'user'
                          ? 'text-blue-100'
                          : darkMode
                          ? 'text-gray-400'
                          : 'text-gray-500'
                      }`}>
                        {formatTime(message.timestamp)}
                      </div>
                    </div>

                    {/* Feedback buttons for assistant messages */}
                    {message.role === 'assistant' && (
                      <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          variant="ghost"
                          className={`h-7 px-2 ${
                            feedback[message.id] === 'helpful'
                              ? darkMode
                                ? 'bg-green-900/50 text-green-400'
                                : 'bg-green-100 text-green-700'
                              : darkMode
                              ? 'text-gray-400 hover:text-green-400'
                              : 'text-gray-500 hover:text-green-600'
                          }`}
                          onClick={() => handleFeedback(message.id, 'helpful')}
                          aria-label="Mark as helpful"
                        >
                          <ThumbsUp className="w-3 h-3 mr-1" />
                          Helpful
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className={`h-7 px-2 ${
                            feedback[message.id] === 'not-helpful'
                              ? darkMode
                                ? 'bg-red-900/50 text-red-400'
                                : 'bg-red-100 text-red-700'
                              : darkMode
                              ? 'text-gray-400 hover:text-red-400'
                              : 'text-gray-500 hover:text-red-600'
                          }`}
                          onClick={() => handleFeedback(message.id, 'not-helpful')}
                          aria-label="Mark as not helpful"
                        >
                          <ThumbsDown className="w-3 h-3 mr-1" />
                          Not helpful
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Loading skeleton */}
              {loading && (
                <div className="flex justify-start">
                  <div className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-4 py-3 backdrop-blur-sm ${
                    darkMode
                      ? 'bg-gray-700/60 border border-gray-600/50'
                      : 'bg-white/80 border border-gray-200/80'
                  }`}>
                    <div className="space-y-2">
                      <Skeleton className={`h-4 w-full ${darkMode ? 'bg-gray-600' : 'bg-gray-200'}`} />
                      <Skeleton className={`h-4 w-3/4 ${darkMode ? 'bg-gray-600' : 'bg-gray-200'}`} />
                      <Skeleton className={`h-4 w-5/6 ${darkMode ? 'bg-gray-600' : 'bg-gray-200'}`} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </Card>

        {/* Input Area */}
        <Card className={`backdrop-blur-xl border-2 transition-colors ${
          darkMode
            ? 'bg-gray-800/40 border-gray-700/50'
            : 'bg-white/60 border-white/80'
        }`}>
          <form onSubmit={handleSubmit} className="p-4">
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about CDO responsibilities, qualifications..."
                  disabled={loading}
                  className={`rounded-full border-2 px-6 py-6 text-base focus-visible:ring-offset-0 transition-colors ${
                    darkMode
                      ? 'bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-400 focus-visible:ring-blue-500'
                      : 'bg-white/80 border-gray-200 text-gray-900 placeholder:text-gray-500 focus-visible:ring-blue-400'
                  }`}
                  aria-label="Message input"
                />
                <p className={`text-xs mt-2 px-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Press Enter to send, Shift+Enter for new line
                </p>
              </div>
              <Button
                type="submit"
                disabled={!input.trim() || loading}
                className="rounded-full w-14 h-14 flex-shrink-0 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
