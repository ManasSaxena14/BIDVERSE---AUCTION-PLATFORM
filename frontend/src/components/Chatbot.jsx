import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { chatService } from '../services';
import { EASE_OUT_EXPO } from '../lib/env';

const GREETING = { role: 'assistant', content: 'Welcome to BidVerse Premium. How may I assist you today?' };

const SUGGESTIONS = ['How does bidding work?', 'What are seller accounts?', 'How do I win an auction?'];

/** Minimal, safe formatter for the model's output: **bold** and "- " bullets. No HTML injection. */
const FormattedMessage = ({ text }) => {
  const renderInline = (line) =>
    line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={i} className="text-text-primary font-semibold">{part.slice(2, -2)}</strong>
      ) : (
        <span key={i}>{part}</span>
      ),
    );

  return (
    <div className="space-y-1.5 leading-relaxed">
      {text.split('\n').map((line, i) => {
        const bullet = line.match(/^\s*[-*•]\s+(.*)/);
        if (bullet) {
          return (
            <div key={i} className="flex gap-2">
              <span className="text-gold mt-[3px]">•</span>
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
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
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

    const history = conversation.slice(1); // drop the canned greeting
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
            ? 'The concierge is currently unavailable. Please explore the marketplace or try again later.'
            : 'I apologize, but the connection was lost. Please try again in a moment.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    send(message);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[48]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="BidVerse Concierge"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            style={{ height: '540px', maxHeight: '75vh', transformOrigin: 'bottom right' }}
            className="absolute bottom-[4.5rem] right-0 w-[calc(100vw-3rem)] sm:w-96 glass-card border-beam rounded-3xl shadow-glass-lg flex flex-col overflow-hidden"
          >
            <div className="relative p-4 flex justify-between items-center border-b border-glass-border bg-gradient-to-r from-gold/[0.12] to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-gold flex items-center justify-center shadow-glow-gold-sm">
                  <Sparkles className="w-4 h-4 text-bg-deep" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-text-primary leading-tight">BidVerse Concierge</h3>
                  <p className="text-[10px] text-neon-green flex items-center gap-1.5 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" /> Online
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4" data-lenis-prevent>
              {conversation.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-gold/15 border border-gold/30 text-text-primary rounded-tr-md'
                        : 'bg-white/[0.03] border border-glass-border text-text-secondary rounded-tl-md'
                    }`}
                  >
                    {msg.role === 'user' ? <p className="whitespace-pre-wrap">{msg.content}</p> : <FormattedMessage text={msg.content} />}
                  </div>
                </motion.div>
              ))}

              {conversation.length === 1 && !isLoading && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="text-xs px-3 py-2 rounded-full border border-gold/20 text-gold bg-gold/[0.05] hover:bg-gold/[0.12] hover:border-gold/40 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.03] border border-glass-border px-4 py-3.5 rounded-2xl rounded-tl-md flex items-center gap-1.5" aria-label="Concierge is typing">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-gold"
                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-glass-border bg-black/30">
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask a question..."
                  maxLength={500}
                  aria-label="Message"
                  className="glass-input !py-2.5 text-sm"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={isLoading || !message.trim()}
                  aria-label="Send message"
                  className="btn-gold !px-3.5 !py-2.5 shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-14 h-14 bg-gradient-gold rounded-full flex items-center justify-center shadow-glow-gold"
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        aria-expanded={isOpen}
      >
        {!isOpen && <span className="absolute inset-0 rounded-full bg-gold/40 animate-ping-slow" aria-hidden="true" />}
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-6 h-6 text-bg-deep" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Bot className="w-6 h-6 text-bg-deep" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

export default Chatbot;
