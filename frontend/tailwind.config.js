/**
 * BidVerse design tokens — "Vault noir × Live floor".
 *
 * Vault noir: warm charcoal surfaces, bone text, champagne reserved for money
 * and the one primary action, a serif for headlines only.
 * Live floor: monospaced figures for anything that moves (prices, timers,
 * counts), amber for "live", green for "price went up / you lead".
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Surfaces: one warm hue, stepped by lightness only.
        ink: {
          950: '#0E0D0C', // page
          900: '#141311', // in-flow panel
          850: '#1A1917', // raised panel, inputs on panels
          800: '#22201D', // popovers, menus
          700: '#2D2A26', // hover fill on raised
        },
        line: {
          DEFAULT: 'rgba(237, 232, 223, 0.08)',
          soft: 'rgba(237, 232, 223, 0.05)',
          strong: 'rgba(237, 232, 223, 0.14)',
        },
        bone: {
          DEFAULT: '#EDE8DF', // primary text
          2: '#A9A398', // supporting
          3: '#958F85', // metadata (passes WCAG AA on every surface)
          4: '#5A554E', // disabled / faint
        },
        champagne: {
          DEFAULT: '#C9A86A',
          hi: '#E2C690', // price text on dark
          lo: '#9C8250',
          ink: '#1A1408', // text on champagne
          wash: 'rgba(201, 168, 106, 0.10)',
        },
        live: { DEFAULT: '#F2A93B', wash: 'rgba(242, 169, 59, 0.12)' },
        up: { DEFAULT: '#57C08C', wash: 'rgba(87, 192, 140, 0.12)' },
        down: { DEFAULT: '#E5674F', wash: 'rgba(229, 103, 79, 0.12)' },
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '10px',
        xl: '14px',
      },
      fontSize: {
        '2xs': ['11px', { lineHeight: '16px' }],
      },
      maxWidth: {
        page: '1320px',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.23, 1, 0.32, 1)',
        'in-out': 'cubic-bezier(0.77, 0, 0.175, 1)',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'live-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        kenburns: {
          from: { transform: 'scale(1.12) translate3d(1.5%, 1%, 0)' },
          to: { transform: 'scale(1) translate3d(0, 0, 0)' },
        },
        aurora: {
          '0%': { transform: 'translate3d(-6%, -4%, 0) rotate(0deg) scale(1)' },
          '50%': { transform: 'translate3d(5%, 6%, 0) rotate(18deg) scale(1.15)' },
          '100%': { transform: 'translate3d(-3%, 3%, 0) rotate(-10deg) scale(0.95)' },
        },
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -8px, 0)' },
        },
        progress: {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
        'ping-soft': {
          '0%': { transform: 'scale(1)', opacity: '0.7' },
          '80%, 100%': { transform: 'scale(2.6)', opacity: '0' },
        },
        'line-up': {
          from: { transform: 'translate3d(0, 105%, 0)' },
          to: { transform: 'translate3d(0, 0, 0)' },
        },
        'spin-border': {
          to: { '--angle': '360deg' },
        },
      },
      animation: {
        ticker: 'ticker var(--ticker-duration, 60s) linear infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        'live-pulse': 'live-pulse 2s ease-in-out infinite',
        'rise-in': 'rise-in 320ms cubic-bezier(0.23, 1, 0.32, 1) both',
        kenburns: 'kenburns 9s cubic-bezier(0.23, 1, 0.32, 1) both',
        aurora: 'aurora 22s ease-in-out infinite alternate',
        float: 'float 5s ease-in-out infinite',
        progress: 'progress var(--progress-duration, 6s) linear both',
        'ping-soft': 'ping-soft 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'line-up': 'line-up 900ms cubic-bezier(0.23, 1, 0.32, 1) both',
        'spin-border': 'spin-border 6s linear infinite',
      },
    },
  },
  future: { hoverOnlyWhenSupported: true },
  plugins: [],
};
