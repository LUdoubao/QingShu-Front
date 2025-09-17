export const onLongPress = {
    mounted(el, binding) {
        if (typeof binding.value !== 'function') {
            throw '回调函数必须是一个函数'
        }

        // 定义变量
        let pressTimer = null

        // 创建计时器（1秒后执行函数）
        const start = (e) => {
            if (e.type === 'click' && e.button !== 0) {
                return
            }

            if (pressTimer === null) {
                pressTimer = setTimeout(() => {
                    binding.value(e)
                }, 500)
            }
        }

        // 取消计时器
        const cancel = () => {
            if (pressTimer !== null) {
                clearTimeout(pressTimer)
                pressTimer = null
            }
        }

        // 添加事件监听器
        el.addEventListener('mousedown', start)
        el.addEventListener('touchstart', start)

        // 取消计时器的事件
        el.addEventListener('click', cancel)
        el.addEventListener('mouseout', cancel)
        el.addEventListener('touchend', cancel)
        el.addEventListener('touchcancel', cancel)
    }
}
