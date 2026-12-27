import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { TOPIC_LABELS } from '../data/siteConfig.js';

function getWelcomeMessage(activeArticle) {
  if (activeArticle) {
    return `I'm reading "${activeArticle.title}" with you. Ask me for key takeaways, policy context, historical background, or global implications.`;
  }
  return 'Welcome! Ask me anything about our published explainers, geopolitics, international relations, global economics, trade, policy, technology, security, or energy.';
}

function getQuickPrompts(activeArticle) {
  if (activeArticle) {
    return ['Detailed summary', 'Key facts & figures', 'Global implications'];
  }
  return [
    "Summarize today's explainers",
    'India–EU FTA key takeaways?',
    'Explain UN peacekeeping mandates',
  ];
}

export default function NewsChatbot({
  articles = [],
  activeArticle = null,
  isOpen,
  onToggle,
  onOpenArticle,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = typeof isOpen === 'boolean' ? isOpen : internalOpen;

  const setOpen = (next) => {
    const value = typeof next === 'function' ? next(open) : next;
    if (typeof onToggle === 'function') {
      onToggle(value);
    } else {
      setInternalOpen(value);
    }
  };

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: getWelcomeMessage(activeArticle),
      suggestedIds: [],
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    if (open && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const resetChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: getWelcomeMessage(activeArticle),
        suggestedIds: [],
      },
    ]);
    setInput('');
  };

  const sendMessage = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          preferredLang: 'en',
          activeArticleId: activeArticle?.id || null,
          history: messages.slice(1).slice(-12).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) throw new Error('Chat API unavailable');
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || 'Sorry, I could not generate a reply right now.',
          suggestedIds: Array.isArray(data.suggestedIds) ? data.suggestedIds : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'The free AI assistant runs on Cloudflare Workers AI once deployed to strategicfolio.com.',
          suggestedIds: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const prompts = getQuickPrompts(activeArticle);

  return (
    <div className="chatbot-root">
      {open && (
        <section className="chatbot-panel" aria-label="Ask AI research assistant">
          <div className="chatbot-header">
            <div className="chatbot-title-wrap">
              <span className="chatbot-badge-icon">
                <Sparkles size={14} />
              </span>
              <div>
                <div className="chatbot-title">The Strategic Folio AI</div>
                <div className="chatbot-subtitle">
                  {activeArticle
                    ? `Reading: ${TOPIC_LABELS[activeArticle.topic] || activeArticle.tag}`
                    : `Global Archive (${articles.length} Explainers)`}
                </div>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button
                type="button"
                className="chatbot-close"
                onClick={resetChat}
                aria-label="Clear chat"
                title="Clear chat"
              >
                <RotateCcw size={13} />
              </button>
              <button
                type="button"
                className="chatbot-close"
                onClick={() => setOpen(false)}
                aria-label="Close AI chat"
                title="Close"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, idx) => {
              const suggestedArticles = Array.isArray(msg.suggestedIds)
                ? msg.suggestedIds
                    .map((id) => articles.find((a) => a.id === id))
                    .filter(Boolean)
                : [];
              return (
                <div key={idx} className={`chat-turn ${msg.role}`}>
                  <div className={`chat-bubble ${msg.role}`}>{msg.content}</div>
                  {msg.role === 'assistant' && suggestedArticles.length > 0 && onOpenArticle && (
                    <div className="chat-suggestions">
                      {suggestedArticles.map((art) => (
                        <button
                          key={art.id}
                          type="button"
                          className="chat-suggest-link"
                          onClick={() => onOpenArticle(art)}
                        >
                          <span>{art.title}</span>
                          <ArrowRight size={12} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="chat-turn assistant">
                <div className="chat-bubble assistant typing">Thinking…</div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {messages.length <= 2 && !loading && (
            <div className="chatbot-quick-prompts">
              {prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  className="chat-prompt-chip"
                  onClick={() => sendMessage(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          <form className="chatbot-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chatbot-input"
              placeholder="Ask about geopolitics, policy, or an article..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1200}
              disabled={loading}
              aria-label="Ask AI question"
            />
            <button
              type="submit"
              className="chatbot-send"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <Send size={14} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`chatbot-fab ${open ? 'open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Ask AI assistant' : 'Open Ask AI assistant'}
      >
        {open ? <X size={18} /> : <Sparkles size={18} />}
        <span>{open ? 'Close' : 'Ask AI'}</span>
      </button>
    </div>
  );
}
