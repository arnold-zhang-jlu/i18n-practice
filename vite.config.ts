import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 项目站点位于 /i18n-practice/ 子路径。
  base: '/i18n-practice/',
  plugins: [react()],
})
