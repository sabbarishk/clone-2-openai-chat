'use client'
import { useState } from 'react'

export default function Home() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Array<{role: string, content: string}>>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    // Add user message to chat
    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Call our API route
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: input,
          history: messages
        })
      })

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // Add AI response to chat
      const aiMessage = { role: 'assistant', content: data.response }
      setMessages(prev => [...prev, aiMessage])
      
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = { 
        role: 'assistant', 
        content: '❌ Sorry, something went wrong. Please check your API key and try again.' 
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([])
    setInput('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-white mb-4">
            ⚡ Clone 2
          </h1>
          <p className="text-xl text-slate-300 mb-2">
            API Integration - OpenAI Chat
          </p>
          <p className="text-sm text-slate-500">
            Day 2: Connecting Real AI (GPT-3.5)
          </p>
        </div>

        {/* Chat Container */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 shadow-xl overflow-hidden">
          
          {/* Messages Area */}
          <div className="h-96 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-slate-400 mt-20">
                <p className="text-lg mb-2">👋 Welcome to Clone 2!</p>
                <p className="text-sm">Ask me anything!</p>
                <div className="mt-4 text-xs space-y-1">
                  <p>💡 Try: "Explain what an API is"</p>
                  <p>💡 Try: "What is orbital mechanics?"</p>
                  <p>💡 Try: "Write a short poem about coding"</p>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-slate-100'
                    }`}
                  >
                    <p className="text-xs font-semibold mb-2 opacity-75">
                      {msg.role === 'user' ? '👤 You' : '🤖 GPT-3.5'}
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))
            )}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-700 rounded-lg p-4">
                  <p className="text-slate-300 text-sm">⏳ AI is thinking...</p>
                </div>
              </div>
            )}
          </div>

          {/* Input Form */}
          <div className="border-t border-slate-700 p-4">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-1 p-3 bg-slate-900 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold px-6 py-3 rounded-lg transition-all transform hover:scale-105 active:scale-95"
              >
                {isLoading ? '...' : 'Send'}
              </button>
            </form>
            
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="mt-2 text-xs text-slate-500 hover:text-slate-300 transition"
              >
                ↻ Clear conversation
              </button>
            )}
          </div>
        </div>

        {/* Info Footer */}
        <div className="mt-6 text-center text-slate-500 text-sm space-y-1">
          <p>🧠 Powered by OpenAI GPT-3.5 Turbo</p>
          <p className="text-xs">Free $5 credit • Perfect for learning!</p>
        </div>

      </div>
    </div>
  )
}
