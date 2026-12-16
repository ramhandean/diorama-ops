/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      screens: {
        xs: '480px',
      },
      colors: {
        background: '#131619',
        surface: {
          DEFAULT: '#1B2023',
          subtle: '#161A1C',
          muted: '#18181c',
        },
        border: {
          DEFAULT: '#394246',
          subtle: '#18181b',
          strong: '#687671',
        },
        foreground: {
          DEFAULT: '#F1F4EF',
          muted: '#A5B0AC',
          dim: '#71717a',
        },
        accent: {
          DEFAULT: '#3b82f6',
          hover: '#2563eb',
        },
        landing: {
          signal: '#D9F485',
          ink: '#1B230C',
          selected: '#252D22',
          focus: '#B7D9FF',
        },
      },
      borderRadius: {
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
    },
  },
  plugins: [],
};
