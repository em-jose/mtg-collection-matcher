import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  resolve: {
    alias: {
      '@components': path.resolve(import.meta.dirname, 'src/components'),
      '@context': path.resolve(import.meta.dirname, 'src/context'),
      '@pages': path.resolve(import.meta.dirname, 'src/pages'),
      '@services': path.resolve(import.meta.dirname, 'src/services'),
      '@utils': path.resolve(import.meta.dirname, 'src/utils'),
      '@hooks': path.resolve(import.meta.dirname, 'src/hooks'),
      '@data': path.resolve(import.meta.dirname, 'src/data'),
      '@types': path.resolve(import.meta.dirname, 'src/types'),
    },
  },
})
