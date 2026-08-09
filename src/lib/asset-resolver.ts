/**
 * Resolves local file paths safely from the /public directory.
 */
export function getModelUrl(relativePath: string): string {
    if (!relativePath) return '';

    // Remove any leading slash
    let cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;

    // Avoid path duplication if 'models/' is already passed in
    if (cleanPath.startsWith('models/')) {
        cleanPath = cleanPath.replace(/^models\//, '');
    }

    // Return clean root-relative public URL
    return `/models/${cleanPath}`;
}