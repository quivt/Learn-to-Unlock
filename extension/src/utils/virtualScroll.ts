export interface VirtualScrollOptions {
  itemHeight: number
  containerHeight: number
  overscan?: number
}

export interface VirtualScrollResult {
  startIndex: number
  endIndex: number
  totalHeight: number
  offsetY: number
  visibleItems: number[]
}

/**
 * Calculate visible range for virtual scrolling
 */
export function calculateVirtualScroll(
  scrollTop: number,
  totalItems: number,
  options: VirtualScrollOptions
): VirtualScrollResult {
  const { itemHeight, containerHeight, overscan = 3 } = options

  // Calculate visible range
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
  const endIndex = Math.min(
    totalItems - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  )

  // Calculate total height
  const totalHeight = totalItems * itemHeight

  // Calculate offset for positioning
  const offsetY = startIndex * itemHeight

  // Generate visible item indices
  const visibleItems: number[] = []
  for (let i = startIndex; i <= endIndex; i++) {
    visibleItems.push(i)
  }

  return {
    startIndex,
    endIndex,
    totalHeight,
    offsetY,
    visibleItems,
  }
}
