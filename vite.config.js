import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages 및 Netlify 정적 호스팅을 위한 상대 경로(base: './') 설정
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
