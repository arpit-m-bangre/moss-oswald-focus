/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        glass: 'var(--bg-glass)',
        'border-soft': 'var(--border-soft)',
        'border-strong': 'var(--border-strong)',
        sage: 'var(--accent-sage)',
        'sage-text': 'var(--accent-sage-text)',
        sky: 'var(--accent-sky)',
        'sky-fill': 'var(--accent-sky-fill)',
        gold: 'var(--accent-gold)',
        tan: 'var(--accent-tan)',
        ink: 'var(--text-primary)',
        muted: 'var(--text-muted)',
        'on-sage': 'var(--text-on-sage)',
        'on-sky': 'var(--text-on-sky)',
        'on-gold': 'var(--text-on-gold)',
        'on-tan': 'var(--text-on-tan)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        body: 'var(--font-body)',
      },
      borderRadius: {
        card: 'var(--radius-card)',
        inner: 'var(--radius-inner)',
        charm: 'var(--radius-charm)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        pill: 'var(--shadow-pill)',
      },
      minHeight: {
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
    },
  },
  plugins: [],
};
