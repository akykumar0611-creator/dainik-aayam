import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Send, Sparkles, X } from 'lucide-react';

function getWelcomeMessage(preferredLang, activeArticle) {
  if (activeArticle) {
    return preferredLang === 'hi'
      ? `मैं अभी "${activeArticle.translations?.hi?.title || activeArticle.title}" पढ़ रहा हूँ। इससे जुड़ा कोई भी सवाल पूछें!`
      : `I'm reading "${activeArticle.title}" with you. Ask me for key facts, a quick summary, or a Hindi explanation!`;
  }
  return preferredLang === 'hi'
    ? 'नमस्ते! द स्ट्रैटेजिक फोलियो (The Strategic Folio) के लेखों या किसी भी सामान्य विषय पर सवाल पूछें — हिंदी या अंग्रेज़ी में।'
    : 'Hi! Ask me anything — our published articles, Indian polity, economy, science, tech, or general knowledge. I reply in crisp English (or Hindi if you ask in Hindi).';
}

function getQuickPrompts(preferredLang, activeArticle) {
  if (activeArticle) {
    return preferredLang === 'hi'
      ? ['इस लेख का विस्तृत सार बताओ', 'मुख्य तथ्य और आँकड़े क्या हैं?', 'Explain this simply in English']
      : ['Detailed summary', 'Key facts & numbers', 'Explain this in Hindi'];
  }
  return preferredLang === 'hi'
    ? ['आज के प्रमुख लेखों का सार बताओ', 'होर्मुज संकट का भारत पर असर?', 'PSU बैंकों में 49% FDI बिल समझाओ']
    : ["Summarize today's explainers", 'Hormuz crisis impact on India?', 'Explain the 49% PSU bank bill'];
}

export default function NewsChatbot({
  articles = [],
  activeArticle = null,
  preferredLang = 'en',
  isOpen,
  onToggle,
  onOpenArticle,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false);
  const open = typeof isOpen === 'boolean' ? isOpen : internalOpen;

  const setOpen = (next) => {
    const value = typeof next === 'function' ? next(open) : next;
    if (value) setHasOpenedOnce(true);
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
      content: getWelcomeMessage(preferredLang, activeArticle),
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
        content: getWelcomeMessage(preferredLang, activeArticle),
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
          preferredLang,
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

  const prompts = getQuickPrompts(preferredLang, activeArticle);

  return (
    <div className="chatbot-root">
      {open && (
        <section className="chatbot-panel" aria-label="Ask AI reading assistant">
          <div className="chatbot-header">
            <div className="chatbot-title-wrap">
              <span className="chatbot-badge-icon">
                <Sparkles size={14} />
              </span>
              <div>
                <div className="chatbot-title">The Strategic Folio AI</div>
                <div className="chatbot-subtitle">
                  {activeArticle
                    ? `Reading: ${activeArticle.tag} · Full Archive (${articles.length})`
                    : `Full Archive (${articles.length} Articles) · EN / HI`}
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
                  <div className={`chat-bubble hindi-text ${msg.role}`}>
                    {msg.content}
                  </div>
                  {msg.role === 'assistant' && suggestedArticles.length > 0 && onOpenArticle && (
                    <div className="chat-suggestions">
                      {suggestedArticles.map((art) => {
                        const displayTitle =
                          preferredLang === 'hi' && art.translations?.hi?.title
                            ? art.translations.hi.title
                            : art.title;
                        return (
                          <button
                            key={art.id}
                            type="button"
                            className="chat-suggest-link hindi-text"
                            onClick={() => onOpenArticle(art)}
                          >
                            <span>{displayTitle}</span>
                            <ArrowRight size={12} />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="chat-bubble assistant typing">
                <span className="typing-dots">Thinking</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {messages.length <= 2 && (
            <div className="chatbot-prompts">
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="chat-prompt-chip hindi-text"
                  onClick={() => sendMessage(prompt)}
                  disabled={loading}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form className="chatbot-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chatbot-input hindi-text"
              placeholder={
                preferredLang === 'hi'
                  ? 'हिंदी या अंग्रेज़ी में पूछें...'
                  : 'Ask anything in English or Hindi...'
              }
              maxLength={1200}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              className="chatbot-send"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`chatbot-fab ${!open && !hasOpenedOnce ? 'pulse-ring' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Ask AI assistant' : 'Open Ask AI assistant'}
      >
        {open ? <X size={17} /> : <Sparkles size={17} />}
        <span>{open ? 'Close' : 'Ask AI'}</span>
      </button>
    </div>
  );
}
