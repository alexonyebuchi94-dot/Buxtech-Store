/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: 'rgb(var(--c-base) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        surfaceHover: 'rgb(var(--c-surface-hover) / <alpha-value>)',
        border: 'rgb(var(--c-border) / <alpha-value>)',
        cyan: 'rgb(var(--c-cyan) / <alpha-value>)',
        violet: 'rgb(var(--c-violet) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Montserrat"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 6px 20px rgba(10, 149, 255, 0.18)',
        glowStrong: '0 10px 28px rgba(10, 149, 255, 0.28)',
      },
      backgroundImage: {
        'grad-glow': 'none',
        'grad-line': 'linear-gradient(90deg, #0A95FF, #155EEF)',
      },
    },
  },
  plugins: [],
}
