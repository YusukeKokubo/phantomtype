import { getImage } from "astro:assets"
import { calcSize } from "./calc-size"
import type { Photo } from "./photos"

type Picture = {
  src: string
  srcset: string
  width: number
  height: number
}

/** クライアントに渡す写真の情報。画像の URL はビルド時に決まる */
export type GalleryPhoto = {
  id: string
  href: string
  name: string
  location: string
  takenAt: string
  camera: string
  lens: string
  focalLength: string
  fNumber: string
  exposure: string
  iso: string
  lqip: string
  alt: string
  thumb: string
  card: Picture
  full: Picture
}

async function picture(
  photo: Photo,
  widths: number[],
  maxWidth: number,
  maxHeight: number,
): Promise<Picture> {
  const size = calcSize(photo.image, maxWidth, maxHeight)
  const image = await getImage({ src: photo.image, widths, ...size })
  return { src: image.src, srcset: image.srcSet.attribute, ...size }
}

export function toGalleryPhotos(photos: Photo[]): Promise<GalleryPhoto[]> {
  return Promise.all(
    photos.map(async (photo) => {
      const { exif } = photo
      const id = encodeURIComponent(photo.filename)
      return {
        id,
        href: `/${photo.city}/photo/${id}`,
        name: photo.name,
        location: photo.location,
        takenAt: photo.takenAt,
        camera: `${exif.Make} ${exif.Model}`.trim(),
        lens: exif.LensModel,
        focalLength: `${exif.FocalLength} (${exif.FocalLengthIn35mmFormat} mm)`,
        fNumber: exif.FNumber,
        exposure: `${exif.ExposureTime}S`,
        iso: `ISO ${exif.ISO}`,
        lqip: photo.lqip,
        alt: `${photo.city} ${photo.name}の写真`,
        thumb: (await getImage({ src: photo.image, width: 96 })).src,
        card: await picture(photo, [800, 1200, 1920], 1000, 1000),
        full: await picture(photo, [1200, 1920], 1920, 1080),
      }
    }),
  )
}
