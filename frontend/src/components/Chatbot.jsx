import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, ArrowUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { chatService } from '../services';

const GREETING = { role: 'assistant', content: 'Hi, I can answer questions about bidding, selling and how auctions close on BidVerse.' };
const SUGGESTIONS = ['How does bidding work?', 'How do I sell a lot?', 'What happens when I win?'];

/** Minimal, safe formatter for the model's output: **bold** and "- " bullets. No HTML injection. */
const FormattedMessage = ({ text }) => {
  const renderInline = (line) =>
    line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={i} className="font-semibold text-bone">{part.slice(2, -2)}</strong>
      ) : (
        <span key={i}>{part}</span>
      ),
    );

  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        const bullet = line.match(/^\s*[-*•]\s+(.*)/);
        if (bullet) {
          return (
            <div key={i} className="flex gap-2">
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-champagne" />
              <span>{renderInline(bullet[1])}</span>
            </div>
          );
        }
        return line.trim() ? <p key={i}>{renderInline(line)}</p> : null;
      })}
    </div>
  );
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [conversation, setConversation] = useState([GREETING]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [conversation, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || isLoading) return;
    const history = conversation.slice(1);
    setConversation((prev) => [...prev, { role: 'user', content }]);
    setMessage('');
    setIsLoading(true);
    try {
      const data = await chatService.send(content, history);
      setConversation((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      const unavailable = err.response?.status === 503;
      setConversation((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: unavailable
            ? "The assistant isn't available right now. The How it works page covers bidding and selling."
            : "That message didn't go through. Check your connection and try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-dock fixed bottom-4 right-4 z-[48] sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="BidVerse assistant"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, transition: { duration: 0.12 } }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformOrigin: 'bottom right' }}
            className="popover absolute bottom-14 right-0 flex h-[520px] max-h-[calc(100vh-7rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden sm:w-[380px]"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-bone">Ask BidVerse</h2>
                <p className="text-xs text-bone-3">Answers about bidding and selling</p>
              </div>
              <button onClick={() => setIsOpen(false)} aria-label="Close assistant" className="btn btn-ghost btn-icon -mr-2">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 text-sm leading-relaxed">
              {conversation.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-lg px-3.5 py-2.5 ${
                      msg.role === 'user' ? 'bg-champagne-wash text-bone' : 'bg-ink-850 text-bone-2'
                    }`}
                  >
                    {msg.role === 'user' ? <p className="whitespace-pre-wrap">{msg.content}</p> : <FormattedMessage text={msg.content} />}
                  </div>
                </div>
              ))}

              {conversation.length === 1 && !isLoading && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="btn btn-secondary btn-sm font-medium">
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start" aria-label="Assistant is typing">
                  <div className="flex items-center gap-1 rounded-lg bg-ink-850 px-3.5 py-3.5">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="h-1.5 w-1.5 animate-live-pulse rounded-full bg-bone-3" style={{ animationDelay: `${i * 160}ms` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(message); }} className="flex gap-2 border-t border-line p-3">
              <input
                ref={inputRef}
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about bidding or selling…"
                maxLength={500}
                aria-label="Message"
                className="field h-10"
                disabled={isLoading}
              />
              <button type="submit" disabled={isLoading || !message.trim()} aria-label="Send message" className="btn btn-primary btn-icon shrink-0">
                <ArrowUp className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen((v) => !v)}
        className="btn h-12 w-12 rounded-full border border-line-strong bg-ink-800 px-0 text-bone shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] hover:bg-ink-700"
        aria-label={isOpen ? 'Close assistant' : 'Open assistant'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" strokeWidth={1.8} />}
      </button>
    </div>
  );
};

export default Chatbot;
