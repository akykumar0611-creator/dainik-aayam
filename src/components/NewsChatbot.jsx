import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Sparkles, X } from 'lucide-react';

const QUICK_PROMPTS = {
  hi: [
    'Summarize top 5 stories',
    'आज की मुख्य खबरें संक्षेप में बताओ',
    'Which story is covered most?',
  ],
  en: [
    'Summarize top 5 stories',
    'What is the biggest story right now?',
    'Group the news by topic',
  ],
};

export default function NewsChatbot({ articles = [], edition = 'hi', categoryLabel = 'Top News' }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hi! Ask me anything about the headlines currently on Dainik Aayam — in English or Hindi.',
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    if (open && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const sendMessage = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const compactArticles = articles.slice(0, 14).map((a) => ({
        title: a.title,
        source: a.source,
        sourceCount: a.sourceCount || 1,
        summary: a.summary || '',
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          edition,
          category: categoryLabel,
          articles: compactArticles,
          history: messages.slice(1).slice(-4),
        }),
      });

      if (!res.ok) throw new Error('Chat API unavailable');
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply || 'Sorry, I could not generate a reply right now.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'The free AI assistant runs on Cloudflare Workers AI once deployed to dainikaayam.com.',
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

  const prompts = QUICK_PROMPTS[edition] || QUICK_PROMPTS.hi;

  return (
    <div className="chatbot-root">
      {open && (
        <section className="chatbot-panel" aria-label="Ask AI news assistant">
          <div className="chatbot-header">
            <div className="chatbot-title-wrap">
              <Sparkles size={15} />
              <div>
                <div className="chatbot-title">Dainik Aayam AI</div>
                <div className="chatbot-subtitle">
                  Free AI · {categoryLabel} ({edition === 'en' ? 'EN' : 'HI'})
                </div>
              </div>
            </div>
            <button
              type="button"
              className="chatbot-close"
              onClick={() => setOpen(false)}
              aria-label="Close AI chat"
            >
              <X size={16} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`chat-bubble hindi-text ${msg.role === 'user' ? 'user' : 'assistant'}`}
              >
                {msg.content}
              </div>
            ))}

            {loading && (
              <div className="chat-bubble assistant typing">Thinking...</div>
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
              className="chatbot-input"
              placeholder="Ask in English or Hindi..."
              maxLength={300}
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
        className="chatbot-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Ask AI assistant' : 'Open Ask AI assistant'}
      >
        {open ? <X size={18} /> : <MessageSquare size={18} />}
        <span>{open ? 'Close' : 'Ask AI'}</span>
      </button>
    </div>
  );
}
