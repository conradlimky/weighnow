declare const __ASSETS__: Record<string, string>;
/** Where a model or picture is. The address carries a stamp of its contents, so new code never runs with an old saved copy. */
export const asset = (file: string) => { const v = __ASSETS__[file]; return `${import.meta.env.BASE_URL}assets/${file}${v ? `?v=${v}` : ''}`; };
