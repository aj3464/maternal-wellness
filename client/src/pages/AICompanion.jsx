import { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/ui/Spinner';
import { MessageCircleHeart, Send, Bot, User, AlertCircle } from 'lucide-react';

const WELCOME_MESSAGE = {
  role:    'assistant',
  content: "Hi! I'm your maternal wellness companion 💚 I'm here to support you through your pregnancy journey. You can ask me about what to expect this trimester, wellness tips, how to prepare for appointments, or just share how you're feeling. How can I help you today?",
};

function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1
        ${isUser ? 'bg-teal-600' : 'bg-purple-100'}`}>
        {isUser
          ? <User className="w-4 h-4 text-white" />
          : <Bot  className="w-4 h-4 text-purple-600" />
        }
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed
        ${isUser
          ? 'bg-teal-600 text-white rounded-tr-sm'
          : 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm shadow-sm'
        }`}>
        {message.content}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-purple-600" />
      </div>
      <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AICompanion() {
  const { user } = useAuth();
  const [messages,  setMessages]  = useState([WELCOME_MESSAGE]);
  const [input,     setInput]     = useState('');
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const bottomRef   = useRef(null);
  const inputRef    = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function handleSend(ev) {
    ev.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setError('');

    // Optimistically add user message
    const userMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      // Send full history (excluding welcome message) for context
      const history = messages
        .slice(1) // skip welcome
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.post('/ai/chat', {
        message: text,
        history,
      });

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.data.data.response },
      ]);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to get a response. Please try again.');
      // Remove the optimistic user message on error
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  }

  const SUGGESTED = [
    "What should I expect this trimester?",
    "Tips for better sleep during pregnancy",
    "What questions should I ask my doctor?",
    "How can I manage morning sickness?",
  ];

  return (
    <div className="max-w-2xl flex flex-col" style={{ height: 'calc(100vh - 8rem)' }}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 flex-shrink-0">
        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
          <MessageCircleHeart className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">AI Companion</h1>
          <p className="text-sm text-slate-500">
            Trimester {user?.trimester} · Powered by Gemini
          </p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-xs text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
          Online
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5 mb-4 flex-shrink-0">
        <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">
          AI-generated guidance only — not medical advice. Always consult your healthcare provider for medical concerns.
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-2">
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        {loading && <TypingIndicator />}
        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested prompts — only show at start */}
      {messages.length === 1 && (
        <div className="flex-shrink-0 flex flex-wrap gap-2 py-3">
          {SUGGESTED.map((s) => (
            <button
              key={s}
              onClick={() => { setInput(s); inputRef.current?.focus(); }}
              className="text-xs bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full
                         hover:border-teal-400 hover:text-teal-700 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2 pt-3 border-t border-slate-100 flex-shrink-0">
        <textarea
          ref={inputRef}
          className="input resize-none flex-1 min-h-[44px] max-h-[120px] py-2.5"
          placeholder="Ask anything about your pregnancy..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          rows={1}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="btn-primary px-4 h-[44px] flex-shrink-0"
        >
          {loading ? <Spinner size="sm" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
      <p className="text-xs text-slate-400 text-center mt-2 flex-shrink-0">
        Press Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}
