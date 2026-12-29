import ExifReader from "exifreader"
import sharp from "sharp"
import type { City, Exif, Photo } from "../../@types/Photo"

const files = Object.keys(
  import.meta.glob("/src/assets/pics/*/*/*.{jpg,JPG,jpeg,JPEG}"),
)
if (files.length === 0) throw new Error("src/assets/pics に写真がありません")

async function readExif(path: string): Promise<Exif | null> {
  const { exif, file } = await ExifReader.load(path, {
    expanded: true,
    async: true,
  })
  if (!exif || !file) {
    console.warn(`EXIF がないため表示されません: ${path}`)
    return null
  }
  return {
    ImageWidth: file["Image Width"]?.value!,
    ImageLength: file["Image Height"]?.value!,
    Make: exif.Make?.description ?? "",
    Model: exif.Model?.description ?? "",
    DateTimeOriginal: exif.DateTimeOriginal?.description ?? "",
    LensMake: exif.LensMake?.description ?? "",
    LensModel: exif.LensModel?.description ?? "",
    FocalLength: exif.FocalLength?.description ?? "",
    FocalLengthIn35mmFormat: Number.parseInt(
      exif.FocalLengthIn35mmFilm?.description ?? "0",
      10,
    ),
    FNumber: exif.FNumber?.description ?? "",
    ExposureTime: exif.ExposureTime?.description ?? "",
    ISO: Number.parseInt(String(exif.ISOSpeedRatings?.description ?? "0"), 10),
  }
}

async function createLqip(path: string): Promise<string> {
  const buffer = await sharp(path)
    .resize(20, undefined, { withoutEnlargement: true })
    .blur(2)
    .webp({ quality: 20 })
    .toBuffer()
  return `data:image/webp;base64,${buffer.toString("base64")}`
}

const photos: Photo[] = await Promise.all(
  files.map(async (url) => {
    const [city, location, filename] = url.split("/").slice(-3) as [
      string,
      string,
      string,
    ]
    const path = `.${url}`
    const [exif, lqip] = await Promise.all([readExif(path), createLqip(path)])
    return { filename, city, location, url, exif, lqip }
  }),
)

export const cities: City[] = [...new Set(photos.map((p) => p.city))].map(
  (city) => {
    const inCity = photos.filter((p) => p.city === city)
    return {
      city,
      locations: [...new Set(inCity.map((p) => p.location))].map(
        (location) => ({
          location,
          pics: inCity.filter((p) => p.location === location),
        }),
      ),
    }
  },
)
