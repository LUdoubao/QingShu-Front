import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src') // 让 @ 指向 src 目录
    }
  },
  server: {
    proxy: {
      '/user': {
        target: 'http://192.168.179.129:9005',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/user/, '/user')
      }
    }
  }
})