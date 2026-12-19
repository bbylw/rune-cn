import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
  },
  lint: {
    ignorePatterns: ['dist/**'],
    rules: {
      'react/react-in-jsx-scope': 'off',
    },
  },
  fmt: {
    ignorePatterns: ['dist/**', 'shots/**'],
    semi: false,
    singleQuote: true,
  },
})
