export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        display: ['"Playfair Display"', 'serif'],
      },
      colors: {
        bg: {
          deep: '#000000',
          card: '#111111',
          elevated: '#1A1A1A',
        },
        gold: {
          DEFAULT: '#FACC15',
          dim: '#CA8A04',
          muted: '#A16207',
          glow: 'rgba(250, 204, 21, 0.35)',
          '50': 'rgba(250, 204, 21, 0.04)',
          '100': 'rgba(250, 204, 21, 0.08)',
          '200': 'rgba(250, 204, 21, 0.15)',
        },
        neon: {
          green: '#22C55E',
          'green-glow': 'rgba(34, 197, 94, 0.35)',
          'green-dim': 'rgba(34, 197, 94, 0.1)',
          purple: '#8B5CF6',
          'purple-glow': 'rgba(139, 92, 246, 0.35)',
          'purple-dim': 'rgba(139, 92, 246, 0.1)',
          cyan: '#06B6D4',
          'cyan-glow': 'rgba(6, 182, 212, 0.35)',
          'cyan-dim': 'rgba(6, 182, 212, 0.1)',
        },
        glass: {
          border: '#1F1F1F',
          'border-light': '#2A2A2A',
          fill: 'rgba(17, 17, 17, 0.7)',
          'fill-light': 'rgba(17, 17, 17, 0.5)',
        },
        text: {
          primary: '#F5F5F5',
          secondary: '#A1A1AA',
          muted: '#71717A',
          dim: '#52525B',
        },
        danger: {
          DEFAULT: '#EF4444',
          glow: 'rgba(239, 68, 68, 0.35)',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-gold': 'linear-gradient(135deg, #FACC15, #CA8A04)',
        'gradient-hero': 'radial-gradient(ellipse at 50% 0%, rgba(250, 204, 21, 0.06) 0%, transparent 50%)',
      },
      boxShadow: {
        'glow-gold': '0 0 15px rgba(250, 204, 21, 0.2), 0 0 30px rgba(250, 204, 21, 0.06)',
        'glow-gold-sm': '0 0 8px rgba(250, 204, 21, 0.15)',
        'glow-green': '0 0 15px rgba(34, 197, 94, 0.2), 0 0 30px rgba(34, 197, 94, 0.06)',
        'glow-green-sm': '0 0 8px rgba(34, 197, 94, 0.15)',
        'glow-purple-sm': '0 0 8px rgba(139, 92, 246, 0.15)',
        'glow-cyan': '0 0 15px rgba(6, 182, 212, 0.2), 0 0 30px rgba(6, 182, 212, 0.06)',
        'glow-danger': '0 0 15px rgba(239, 68, 68, 0.2), 0 0 30px rgba(239, 68, 68, 0.06)',
        'glass': '0 4px 24px rgba(0, 0, 0, 0.5)',
        'glass-lg': '0 8px 40px rgba(0, 0, 0, 0.6)',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2.5s ease-in-out infinite alternate',
        'shimmer-slow': 'shimmerSlow 1.6s ease-in-out forwards',
        'glow-soft': 'glowSoft 3s ease-in-out infinite',
        'marquee': 'marquee var(--marquee-duration, 40s) linear infinite',
        'ping-slow': 'ping 2.4s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-expo': 'cubic-bezier(0.87, 0, 0.13, 1)',
      },
      keyframes: {
        shimmerSlow: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(300%)' },
        },
        glowSoft: {
          '0%, 100%': { filter: 'drop-shadow(0 0 6px rgba(250, 204, 21, 0.25))' },
          '50%': { filter: 'drop-shadow(0 0 16px rgba(250, 204, 21, 0.55))' },
        },
        marquee: {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 4px rgba(250, 204, 21, 0.15)' },
          '50%': { boxShadow: '0 0 20px rgba(250, 204, 21, 0.35), 0 0 40px rgba(250, 204, 21, 0.1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 4px rgba(250, 204, 21, 0.15), 0 0 8px rgba(250, 204, 21, 0.06)' },
          '100%': { boxShadow: '0 0 15px rgba(250, 204, 21, 0.3), 0 0 25px rgba(250, 204, 21, 0.12)' },
        },
      },
    },
  },
  plugins: [],
}
