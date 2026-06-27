/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1B5E20',
          light: '#2E7D32',
          dark: '#0D3B10',
        },
        secondary: {
          DEFAULT: '#F5F5F0',
          light: '#FAFAF8',
          dark: '#E8E8E0',
        },
        background: '#FFFFFF',
        foreground: '#1A1A1A',
        muted: '#6B7280',
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
      },
      fontFamily: {
        inter: ['Inter'],
      },
      borderRadius: {
        'card': '16px',
        'button': '14px',
        'input': '14px',
        'sheet': '28px',
      },
      spacing: {
        '4': '4px',
        '8': '8px',
        '12': '12px',
        '16': '16px',
        '24': '24px',
        '32': '32px',
        '48': '48px',
      },
    },
  },
  plugins: [],
};
