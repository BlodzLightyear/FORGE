import { env } from '$env/dynamic/public';

// ============================================================================
// Media Service for R2 and ImageKit Integration
// ============================================================================

/**
 * Get Cloudflare R2 URL for exercise media
 */
export function getR2Url(path: string): string {
	return `${env.PUBLIC_CLOUDFLARE_R2_PUBLIC_URL || ''}/${path}`;
}

/**
 * Get ImageKit URL for image transformations
 * @param path - Image path
 * @param transformations - ImageKit transformation parameters
 */
export function getImageKitUrl(
	path: string,
	transformations?: {
		width?: number;
		height?: number;
		quality?: number;
		format?: 'auto' | 'webp' | 'jpg' | 'png';
	}
): string {
	let url = `${env.PUBLIC_IMAGEKIT_URL_ENDPOINT || ''}/${path}`;

	if (transformations) {
		const params = new URLSearchParams();
		if (transformations.width) params.append('w', transformations.width.toString());
		if (transformations.height) params.append('h', transformations.height.toString());
		if (transformations.quality) params.append('q', transformations.quality.toString());
		if (transformations.format) params.append('f', transformations.format);

		const queryString = params.toString();
		if (queryString) {
			url += `?tr=${queryString}`;
		}
	}

	return url;
}

/**
 * Preload media for offline access
 */
export async function preloadMedia(url: string): Promise<void> {
	try {
		const response = await fetch(url);
		const blob = await response.blob();
		// Store in cache or IndexedDB if needed
		console.log('Media preloaded:', url);
	} catch (error) {
		console.error('Failed to preload media:', error);
	}
}
