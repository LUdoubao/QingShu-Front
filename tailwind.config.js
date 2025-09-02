/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography'; // 使用 ES 模块导入
export default {
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {},
    },
    plugins: [
        typography
    ],
}