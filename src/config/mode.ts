/** True while developing and in `npm run build:preview`. Shows sample projects and setup notes; never true in `npm run build`. */
export const isPreview: boolean = import.meta.env.DEV || import.meta.env.VITE_PREVIEW_MODE === 'true';
