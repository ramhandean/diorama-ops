const color = (token) => `rgb(var(--${token}) / <alpha-value>)`;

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
        background: color('background'),
        surface: {
          DEFAULT: color('surface'),
          subtle: color('surface-subtle'),
          muted: color('surface-muted'),
        },
        viewport: color('viewport'),
        border: {
          DEFAULT: color('border'),
          strong: color('border-strong'),
        },
        foreground: {
          DEFAULT: color('foreground'),
          muted: color('foreground-muted'),
          dim: color('foreground-dim'),
        },
        accent: color('accent'),
        primary: {
          DEFAULT: color('primary'),
          hover: color('primary-hover'),
          foreground: color('primary-foreground'),
        },
        selected: color('selected'),
        focus: color('focus'),
        success: color('success'),
        warning: color('warning'),
        danger: color('danger'),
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
