import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  safelist: [
    // Safelist dynamic color classes used throughout the app
    'bg-primary', 'bg-primary/10', 'bg-primary/20', 'text-primary', 'border-primary',
    'bg-accent', 'bg-accent/10', 'bg-accent/20', 'text-accent', 'text-accent-light', 'border-accent',
    'bg-success', 'bg-success/10', 'bg-success/20', 'text-success', 'border-success',
    'bg-warning', 'bg-warning/10', 'bg-warning/20', 'text-warning', 'border-warning',
    'bg-danger', 'bg-danger/10', 'bg-danger/20', 'text-danger', 'border-danger',
    'from-primary', 'to-accent', 'from-primary/10', 'to-accent/10',
    'from-warning', 'from-accent', 'from-success',
    'bg-primary/30', 'bg-accent/20', 'bg-primary/20',
    'border-l-accent', 'border-l-4',
  ],
  theme: {
    extend: {
      colors: {
        // Enterprise Theme Colors
        background: {
          DEFAULT: '#071A3D',
          secondary: '#0D2B5B',
          tertiary: '#0A1F44',
        },
        primary: {
          DEFAULT: '#2563EB',
          light: '#3B82F6',
          dark: '#1D4ED8',
        },
        accent: {
          DEFAULT: '#22D3EE',
          light: '#67E8F9',
          dark: '#06B6D4',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        card: 'rgba(255, 255, 255, 0.08)',
        'card-hover': 'rgba(255, 255, 255, 0.12)',
        'card-border': 'rgba(255, 255, 255, 0.1)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-blue': 'linear-gradient(135deg, #071A3D 0%, #0D2B5B 50%, #071A3D 100%)',
        'gradient-glass': 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
        'gradient-primary': 'linear-gradient(135deg, #2563EB 0%, #22D3EE 100%)',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'glow': '0 0 20px rgba(34, 211, 238, 0.3)',
        'glow-primary': '0 0 20px rgba(37, 99, 235, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(34, 211, 238, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(34, 211, 238, 0.5)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
    },
  },
  plugins: [],
};

export default config;