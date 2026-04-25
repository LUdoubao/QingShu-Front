import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

const resolveManualChunk = (id) => {
    const normalizedId = id.replace(/\\/g, '/')

    if (!normalizedId.includes('node_modules')) {
        return undefined
    }

    if (
        normalizedId.includes('/vue/') ||
        normalizedId.includes('/vue-router/') ||
        normalizedId.includes('/pinia/')
    ) {
        return 'vue-core'
    }

    if (normalizedId.includes('/element-plus/')) {
        return 'element-plus'
    }

    if (
        normalizedId.includes('/chart.js/') ||
        normalizedId.includes('/vue-chartjs/')
    ) {
        return 'charting'
    }

    if (
        normalizedId.includes('/marked/') ||
        normalizedId.includes('/dompurify/') ||
        normalizedId.includes('/html2canvas/')
    ) {
        return 'content-rendering'
    }

    if (normalizedId.includes('/axios/')) {
        return 'networking'
    }

    if (normalizedId.includes('/lodash-es/')) {
        return 'utility-vendor'
    }

    return 'vendor'
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd())
    return {
        plugins: [vue()],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, 'src')
            }
        },
        build: {
            rollupOptions: {
                output: {
                    manualChunks: resolveManualChunk
                }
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
