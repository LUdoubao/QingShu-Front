import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd())
    return {
        plugins: [vue()],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, 'src')
            }
        },
        server: {
            host: env.VITE_APP_HOST,
            port: Number(env.VITE_APP_PORT),
            strictPort: true,
            // 添加跨域头
            cors: {
                origin: '*',
                credentials: true
            },
            proxy: {
                [env.VITE_API_BASE]: {
                    target: env.VITE_API_TARGET,
                    changeOrigin: true,
                    rewrite: (path) =>
                        path.replace(new RegExp(`^${env.VITE_API_BASE}`), ''),
                    ws: true, // 启用WebSocket代理
                    secure: false, // 如果你的 API 服务器不是 HTTPS
                    upgrade: true, // 支持协议升级
                }
            }
        }
    }
})