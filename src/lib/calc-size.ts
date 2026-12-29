import type { ImageMetadata } from "astro"

/**
 * Fit image dimensions within a bounding box while preserving aspect ratio.
 */
export function calcSize(
  image: ImageMetadata,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  const aspectRatio = image.width / image.height

  let newWidth = maxWidth
  let newHeight = maxWidth / aspectRatio

  if (newHeight > maxHeight) {
    newHeight = maxHeight
    newWidth = maxHeight * aspectRatio
  }

  return { width: Math.round(newWidth), height: Math.round(newHeight) }
}
