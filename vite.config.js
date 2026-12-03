import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for ResumeIQ (React + JavaScript)
// base: './' ensures relative asset paths so the app works seamlessly
// on GitHub Pages (https://<username>.github.io/<repo>/), Vercel, Netlify, and local static servers.
export default defineConfig({
  plugins: [react()],
  base: './',
});
