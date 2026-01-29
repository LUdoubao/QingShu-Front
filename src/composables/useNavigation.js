// useNavigation.js
import { useRouter } from 'vue-router'
import {isMobile} from "@/utils/device.js";

export function useNavigation() {
    const router = useRouter()

    const navigate = (to, options = {}) => {
        const {
            newTab = false,
            replace = false,
            query = {},
            hash = ''
        } = options

        if (newTab && !isMobile()) {
            const routeData = router.resolve({
                ...to,
                query: { ...to.query, ...query },
                hash
            })
            window.open(routeData.href, '_blank')
        } else {
            if (replace) {
                router.replace({ ...to, query, hash })
            } else {
                router.push({ ...to, query, hash })
            }
        }
    }

    const viewQuoteDetail = (quoteId, options = {}) => {
        navigate(
            { name: 'QuoteDetail', params: { id: quoteId } },
            options
        )
    }

    return {
        navigate,
        viewQuoteDetail
    }
}