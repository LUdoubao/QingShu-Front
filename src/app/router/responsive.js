import { isMobile } from "@/shared/lib/device";

export const createResponsiveView = (mobileLoader, desktopLoader) => () => (isMobile() ? mobileLoader() : desktopLoader());
