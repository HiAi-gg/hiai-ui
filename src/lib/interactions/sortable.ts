/**
 * Pure list-reordering helpers shared by pointer drag-and-drop and keyboard sorting.
 */
export function reorderList<T>(items: ReadonlyArray<T>, fromIndex: number, toIndex: number): T[] {
	if (
		fromIndex === toIndex ||
		fromIndex < 0 ||
		toIndex < 0 ||
		fromIndex >= items.length ||
		toIndex >= items.length
	) {
		return [...items];
	}
	const copy = [...items];
	const [moved] = copy.splice(fromIndex, 1);
	copy.splice(toIndex, 0, moved);
	return copy;
}

/**
 * Computes target insertion index (`0..rects.length`) from pointer Y coordinate.
 */
export function computeDropIndex(rects: ReadonlyArray<{ top: number; height: number }>, clientY: number): number {
	for (let i = 0; i < rects.length; i++) {
		const mid = rects[i].top + rects[i].height / 2;
		if (clientY < mid) return i;
	}
	return rects.length;
}
