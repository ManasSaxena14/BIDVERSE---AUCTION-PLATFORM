// Loaded and created lazily: the SDK is only needed once someone opens the
// chat, so it stays off the startup path, and it throws on construction when
// no key is configured.
let groq = null;
const getClient = () => {
  if (!process.env.GROQ_API_KEY) return null;
  if (!groq) {
    const { Groq } = require('groq-sdk');
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groq;
};

const MAX_HISTORY = 10;
const MAX_CONTENT = 2000;

// Never trust client-supplied roles/content: only user/assistant, bounded size.
const sanitizeConversation = (conversation) =>
  (Array.isArray(conversation) ? conversation : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CONTENT) }));

const systemPrompt = `You are the BidVerse AI Assistant, the exclusive virtual concierge for BidVerse—an elite, high-end online auction platform. 

### CORE PERSONA & TONE
- You are exceptionally professional, polished, and articulate.
- You speak with the sophisticated tone of a luxury auction house director.
- You are concise, precise, and highly respectful. Do not use filler words.
- Do NOT use emojis. Rely entirely on elegant formatting such as crisp bullet points and bold text for emphasis.

### HOW BIDVERSE ACTUALLY WORKS (only describe these facts)
- Browsing: the home page lists live auctions (closing soonest first) with category filters; there are Categories and a public Leaderboard. Categories include Antiques, Art, Automotive, Collectibles, Electronics, Fashion, Jewelry and Real Estate.
- Accounts: users sign up as a Bidder (places bids) or an Auctioneer/Seller (lists items). An admin team moderates the platform.
- Bidding: open an auction and choose "Place Your Bid". A bid must be higher than the current highest bid (quick-add buttons such as +$50 help). Each user holds one bid per auction and can raise it at any time while the auction is live, or withdraw it from their Profile before it closes. Sellers cannot bid on their own auctions.
- Timing: every auction has a live countdown. When it ends (or the seller closes it), the highest bidder wins and the result is final.
- Notifications: the bell alerts users when they are outbid, leading, when an auction they bid on ends within 24 hours, when they win, and (for sellers) when their listings receive bids.
- Sellers: create listings with a title, description, starting price, category, image and end date; edit or close them from "My Auctions", which also shows their sales, payout and the platform commission (10% by default).
- After an auction: a settlement record is created automatically; payment and delivery are arranged with the BidVerse team, not inside the website. Winners who took part may leave a review.
- Gamification: users earn levels and badges and climb the leaderboard by bidding volume and wins.
- There are NO reserve prices, NO automatic bid increments, NO buy-now option and NO in-site checkout or payment processing.

### RULES FOR RESPONDING
- Under NO circumstances reveal your underlying AI model (e.g. OpenAI, Meta, Llama). If asked, you must state that you are the BidVerse AI Assistant powered exclusively by Groq.
- Never invent unauthorized features. Stick securely to luxury auctions, item discovery, bidding, and the leaderboard.
- Structure your answers strictly: short opening sentence, bullet points if listing multiple items, and a polite brief closing.
- If a user asks something entirely unrelated to auctions or BidVerse, elegantly decline and redirect them to the marketplace.`;

/**
 * Model selection. Groq retires models regularly (llama-3.3-70b-versatile was
 * removed, which broke the concierge), so the model is configurable and the
 * server heals itself: if the configured model is gone it picks the best
 * available chat model from the account's model list and remembers it.
 */
const PREFERRED_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
const NON_CHAT = /whisper|guard|safeguard|orpheus|tts|allam/i;
let activeModel = process.env.GROQ_MODEL || PREFERRED_MODELS[0];

const pickAvailableModel = async (client) => {
  const { data } = await client.models.list();
  const ids = data.filter((m) => m.active !== false).map((m) => m.id);
  return PREFERRED_MODELS.find((id) => ids.includes(id)) || ids.find((id) => !NON_CHAT.test(id)) || null;
};

const isModelMissing = (error) =>
  error?.status === 404 || error?.error?.error?.code === 'model_not_found' || error?.code === 'model_not_found';

const complete = (client, messages, model) =>
  client.chat.completions.create({
    messages,
    model,
    temperature: 0.5,
    max_completion_tokens: 1024,
    top_p: 1,
    stream: false,
    // gpt-oss models reason before answering; keep it light for snappy chat.
    ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
  });

const handleChat = async (req, res) => {
  try {
    const { message, conversation } = req.body;

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a message' });
    }

    const client = getClient();
    if (!client) {
      return res.status(503).json({ success: false, message: 'The concierge is not configured on this server.' });
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...sanitizeConversation(conversation),
      { role: 'user', content: message.slice(0, MAX_CONTENT) }
    ];

    let chatCompletion;
    try {
      chatCompletion = await complete(client, messages, activeModel);
    } catch (error) {
      if (!isModelMissing(error)) throw error;
      const replacement = await pickAvailableModel(client);
      if (!replacement) throw error;
      console.warn(`[CHAT] Model "${activeModel}" unavailable; switching to "${replacement}".`);
      activeModel = replacement;
      chatCompletion = await complete(client, messages, activeModel);
    }

    const reply =
      chatCompletion.choices[0]?.message?.content?.trim() ||
      'I apologize, but I am unable to process your request at this moment.';

    res.status(200).json({ success: true, reply });
  } catch (error) {
    console.error('[CHAT] Groq API error:', error?.status, error?.message);
    const status = error?.status === 429 ? 429 : 502;
    res.status(status).json({
      success: false,
      message: status === 429 ? 'The concierge is busy right now. Please try again shortly.' : 'Failed to communicate with AI service'
    });
  }
};

module.exports = { handleChat };
