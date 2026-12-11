/**
 * Keep-alive for Render's free tier.
 *
 * A free Render web service sleeps after 15 minutes without inbound traffic,
 * and the next visitor waits 20–60 s for it to wake. This pings the service's
 * own public URL (which counts as inbound traffic) every few minutes, so it
 * never reaches the idle limit. It cannot wake a service that is already
 * asleep; the GitHub Actions workflow and an external monitor cover that
 * (see README, "Keeping the free tier awake").
 *
 * Render sets RENDER_EXTERNAL_URL automatically. Elsewhere set KEEP_ALIVE_URL,
 * or KEEP_ALIVE=false to turn it off. One always-on free service uses about
 * 744 of the 750 free instance hours a month, so keep only one awake.
 */
const DEFAULT_MINUTES = 10;

const startKeepAlive = () => {
  const base = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
  if (!base || process.env.KEEP_ALIVE === 'false') return null;

  // Stay well under Render's 15-minute idle limit.
  const minutes = Math.min(Math.max(Number(process.env.KEEP_ALIVE_INTERVAL_MIN) || DEFAULT_MINUTES, 1), 14);
  const url = `${base}/api/health?source=keep-alive`;

  const ping = async () => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) console.warn(`[KEEP-ALIVE] ${url} answered ${res.status}`);
    } catch (err) {
      console.warn(`[KEEP-ALIVE] ping failed: ${err.message}`);
    }
  };

  console.log(`[KEEP-ALIVE] Pinging ${base} every ${minutes} min.`);
  const timer = setInterval(ping, minutes * 60 * 1000);
  timer.unref();
  return timer;
};

module.exports = startKeepAlive;
