/** @type {import('tailwindcss').Config} */
// Semua warna = token dari app/globals.css (design system Variasi B, lihat .interface-design/system.md).
const t = (nama) => `rgb(var(--${nama}) / <alpha-value>)`;

module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#fff',
      black: '#000',
      canvas: t('canvas'),
      surface: { DEFAULT: t('surface'), 2: t('surface-2') },
      sunken: t('sunken'),
      ink: { DEFAULT: t('ink'), 2: t('ink-2'), 3: t('ink-3'), 4: t('ink-4') },
      line: { DEFAULT: t('line'), strong: t('line-strong') },
      brand: { DEFAULT: t('brand'), strong: t('brand-strong'), 2: t('brand-2'), soft: t('brand-soft') },
      'on-brand': { DEFAULT: t('on-brand'), 2: t('on-brand-2') },
      hijau: t('hijau'),
      lime: t('lime'),
      amber: t('amber'),
      'on-amber': t('on-amber'),
      ok: { DEFAULT: t('ok'), soft: t('ok-soft') },
      warn: { DEFAULT: t('warn'), soft: t('warn-soft') },
      bad: { DEFAULT: t('bad'), soft: t('bad-soft') },
    },
    fontFamily: {
      sans: ['var(--font-sans)'],
      display: ['var(--font-display)'],
      mono: ['var(--font-mono)'],
    },
    fontSize: {
      '2xs': ['11px', { lineHeight: '14px', letterSpacing: '0.04em' }],
      xs: ['12px', '16px'],
      sm: ['14px', '20px'],
      base: ['16px', '24px'],
      lg: ['18px', { lineHeight: '26px' }],
      xl: ['21px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
      '2xl': ['26px', { lineHeight: '32px', letterSpacing: '-0.02em' }],
      '3xl': ['34px', { lineHeight: '40px', letterSpacing: '-0.02em' }],
      display: ['72px', { lineHeight: '1', letterSpacing: '-0.03em' }],
    },
    borderRadius: {
      none: '0',
      sm: '10px',
      DEFAULT: '12px',
      md: '16px',
      lg: '24px',
      xl: '28px',
      full: '9999px',
    },
    extend: {
      boxShadow: {
        kartu: '0 1px 2px rgb(var(--ink) / 0.04)',
        angkat: '0 1px 2px rgb(var(--ink) / 0.06), 0 24px 60px -20px rgb(var(--brand) / 0.35)',
        cincin: '0 0 0 3px rgb(var(--brand)), 0 0 0 6px rgb(var(--lime))',
      },
      transitionTimingFunction: { keluar: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      width: { sidebar: '264px' },
      padding: { sidebar: '264px' },
    },
  },
  plugins: [],
};
