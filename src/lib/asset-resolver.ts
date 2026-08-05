/**
 * Resolves local file paths safely from the /public directory.
 */
export function getModelUrl(relativePath: string): string {
    if (!relativePath) return '';

    // 1. Remove any leading slash
    let cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;

    // 2. Avoid path duplication if 'models/' is already passed in
    if (cleanPath.startsWith('models/')) {
        cleanPath = cleanPath.replace(/^models\//, '');
    }

    // 3. Return clean root-relative public URL
    return `/models/${cleanPath}`;
}