/**
 * Utility helper functions for GymRat
 */

/**
 * Format duration in seconds to MM:SS format
 */
export function formatDuration(seconds: number): string {
	const mins = Math.floor(seconds / 60);
	const secs = seconds % 60;
	return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format date to readable string
 * Accepts Date, Firestore Timestamp, or any object with seconds property
 */
export function formatDate(date: Date | { seconds: number } | null | undefined): string {
	if (!date) return '';

	// Convert Firestore Timestamp to Date if needed
	const dateObj = date instanceof Date ? date : new Date((date as { seconds: number }).seconds * 1000);

	return new Intl.DateTimeFormat('es-ES', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	}).format(dateObj);
}

/**
 * Format weight with unit
 */
export function formatWeight(weight: number, unit: 'kg' | 'lb'): string {
	return `${weight} ${unit}`;
}

/**
 * Convert kg to lb
 */
export function kgToLb(kg: number): number {
	return Math.round(kg * 2.20462 * 10) / 10;
}

/**
 * Convert lb to kg
 */
export function lbToKg(lb: number): number {
	return Math.round(lb * 0.453592 * 10) / 10;
}

/**
 * Generate unique ID
 */
export function generateId(): string {
	return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Check if online
 */
export function isOnline(): boolean {
	return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
	func: T,
	wait: number
): (...args: Parameters<T>) => void {
	let timeout: ReturnType<typeof setTimeout>;
	return function executedFunction(...args: Parameters<T>) {
		const later = () => {
			clearTimeout(timeout);
			func(...args);
		};
		clearTimeout(timeout);
		timeout = setTimeout(later, wait);
	};
}
