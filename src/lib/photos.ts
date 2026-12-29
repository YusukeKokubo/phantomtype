import type { ImageMetadata } from "astro"
import ExifReader from "exifreader"
import sharp from "sharp"

export type Exif = {
  ImageWidth: number
  ImageLength: number
  Make: string
  Model: string
  DateTimeOriginal: string
  FNumber: string
  FocalLength: string
  FocalLengthIn35mmFormat: number
  ISO: number
  ExposureTime: string
  LensModel: string
}

export type Photo = {
  filename: string
  city: string
  location: string
  /** 表示名。ファイル名がカメラの連番（英数字だけ）なら場所の名前を使う */
  name: string
  /** 撮影日時（YYYY-MM-DD HH:mm） */
  takenAt: string
  image: ImageMetadata
  lqip: string
  exif: Exif
}

export type City = {
  city: string
  /** 都市のサムネイルと OGP に使う写真 */
  cover: Photo
  /** 撮影日時の古い順 */
  photos: Photo[]
}

const images = import.meta.glob<ImageMetadata>(
  "/src/assets/pics/*/*/*.{jpg,JPG,jpeg,JPEG}",
  { eager: true, import: "default" },
)
if (Object.keys(images).length === 0)
  throw new Error("src/assets/pics に写真がありません")

// Cloudflare は NFC の URL で配信するため、NFD のファイル名は本番で 500 エラーになる
const nfdPaths = Object.keys(images).filter((p) => p !== p.normalize("NFC"))
if (nfdPaths.length > 0)
  throw new Error(`ファイル名を NFC に直してください:\n${nfdPaths.join("\n")}`)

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
    LensModel: (exif.LensModel?.description ?? "").replace(/\0/g, ""),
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

function displayName(filename: string, location: string): string {
  const stem = filename.replace(/\.[^.]+$/, "")
  return /^[\w().-]+$/.test(stem) ? location : stem
}

/** EXIF の "YYYY:MM:DD HH:mm:ss" を "YYYY-MM-DD HH:mm" にする */
function formatTakenAt(dateTime: string): string {
  const [date = "", time = ""] = dateTime.split(" ")
  return `${date.replaceAll(":", "-")} ${time.slice(0, 5)}`
}

async function createLqip(path: string): Promise<string> {
  const buffer = await sharp(path)
    .resize(20, undefined, { withoutEnlargement: true })
    .blur(2)
    .webp({ quality: 20 })
    .toBuffer()
  return `data:image/webp;base64,${buffer.toString("base64")}`
}

const photos = (
  await Promise.all(
    Object.entries(images).map(async ([url, image]) => {
      const [city, location, filename] = url.split("/").slice(-3) as [
        string,
        string,
        string,
      ]
      const path = `.${url}`
      const [exif, lqip] = await Promise.all([readExif(path), createLqip(path)])
      return (
        exif && {
          filename,
          city,
          location,
          name: displayName(filename, location),
          takenAt: formatTakenAt(exif.DateTimeOriginal),
          image,
          exif,
          lqip,
        }
      )
    }),
  )
).filter((p) => p !== null)

export const cities: City[] = [...Map.groupBy(photos, (p) => p.city)].map(
  ([city, inCity]) => ({
    city,
    cover: inCity[0]!,
    photos: inCity.toSorted((a, b) =>
      a.exif.DateTimeOriginal < b.exif.DateTimeOriginal ? -1 : 1,
    ),
  }),
)
