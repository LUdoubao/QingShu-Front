/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography'; // 使用 ES 模块导入
export default {
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                main: "#0F172A",
                card: "rgba(30, 41, 59, 0.4)",
                primary: "#F8FAFC",
                secondary: "#94A3B8",
                accent: "#EAB308",
                "deep-cyan": "#0A2342",
                "ink-dark": "#051428",
                "ink-medium": "#14325C",
                "gold-light": "#FFD700",
                "gold-dark": "#D4AF37",
                "cyan-light": "#2C5F8F",
            },
            fontFamily: {
                serif: ['"Noto Serif SC"', '"Songti SC"', "serif"],
                sans: ["Inter", '"PingFang SC"', "sans-serif"],
            },
        },
    },
    plugins: [
        typography
    ],
}
