import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/solid/popover"
import { Preferences, usePreference } from "@ui-sdk/solid/preferences"
import { createMemo, createSignal, For, flush, onSettled, Show } from "solid-js"
import type { GalleryPhoto } from "../../lib/gallery"
import { photoSize } from "../../lib/preferences"
import { FilterSelect, type Option } from "./FilterSelect"
import { LocationCombobox } from "./LocationCombobox"
import { PhotoCard } from "./PhotoCard"
import { transitionPhoto, waitForPhoto } from "./photo-transition"
import { Segments } from "./Segments"
import { Viewer } from "./Viewer"

const orders = [
  { value: "oldest", label: "古い順" },
  { value: "newest", label: "新しい順" },
] as const

const sizes = [
  { value: "large", label: "大" },
  { value: "medium", label: "中" },
  { value: "small", label: "小" },
] as const

// input.css の .photo-columns の列数と合わせる
const imageSizes = {
  large: "100vw",
  medium: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  small: "(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw",
}

function toOptions(values: string[]): Option[] {
  return [...new Set(values)]
    .filter((value) => value !== "")
    .sort((a, b) => a.localeCompare(b, "ja"))
    .map((value) => ({ value, label: value }))
}

const matches = (selected: string[], value: string) =>
  selected.length === 0 || selected.includes(value)

/** photos は撮影日時の古い順 */
export default function Gallery(props: { photos: GalleryPhoto[] }) {
  const [locations, setLocations] = createSignal<string[]>([])
  const [cameras, setCameras] = createSignal<string[]>([])
  const [lenses, setLenses] = createSignal<string[]>([])
  const [order, setOrder] = createSignal<"oldest" | "newest">("oldest")
  const [viewing, setViewing] = createSignal<number | null>(null)
  const size = usePreference(photoSize)

  const visible = createMemo(() => {
    const filtered = props.photos.filter(
      (photo) =>
        matches(locations(), photo.location) &&
        matches(cameras(), photo.camera) &&
        matches(lenses(), photo.lens),
    )
    return order() === "newest" ? filtered.toReversed() : filtered
  })

  // 閉じるときは viewing が先に null になるため、フォーカスを戻す写真を別に持つ
  let lastViewedId = ""
  let galleryTitle = ""
  const lastViewed = () => document.getElementById(lastViewedId)

  const show = (index: number | null) => {
    const photo = index === null ? undefined : visible()[index]
    if (photo) lastViewedId = photo.id
    document.title = photo ? `${photo.name} | ${galleryTitle}` : galleryTitle
    setViewing(photo ? index : null)
    flush()
  }
  const showOpened = async (index: number) => {
    show(index)
    await waitForPhoto(
      document.querySelector<HTMLImageElement>("[data-current-photo]"),
    )
  }
  const showClosed = () => {
    show(null)
    lastViewed()?.scrollIntoView({ block: "nearest" })
  }

  // 開いている間は URL を写真のページに合わせる。再読み込みや共有では、そのページが開く
  const open = (index: number) => {
    // 閉じたときにブラウザが元の位置へ戻すと、最後に見た写真へ動かせない
    history.scrollRestoration = "manual"
    history.pushState(null, "", visible()[index]?.href)
    transitionPhoto({
      from: document.getElementById(visible()[index]?.id ?? ""),
      update: () => showOpened(index),
    })
  }
  const change = (index: number | null) => {
    if (index === null) {
      history.back()
      return
    }
    history.replaceState(null, "", visible()[index]?.href)
    show(index)
  }

  onSettled(() => {
    galleryTitle = document.title
    const galleryPath = location.pathname
    const sync = (event: PopStateEvent) => {
      const isGallery = location.pathname === galleryPath
      // ページ内リンクの # だけが変わったとき
      if (isGallery && viewing() === null) return
      const index = visible().findIndex(
        (photo) => photo.href === location.pathname,
      )
      // 絞り込みで一覧から外れた写真へ進んだときは、写真のページを読み込む
      if (!isGallery && index === -1) {
        location.reload()
        return
      }
      const update = isGallery ? showClosed : () => showOpened(index)
      // スワイプで戻るときなど、ブラウザが自分で画面を動かした場合は重ねて動かさない
      if (event.hasUAVisualTransition) update()
      else if (isGallery) transitionPhoto({ update, to: lastViewed })
      else
        transitionPhoto({
          update,
          from: document.getElementById(visible()[index]?.id ?? ""),
        })
    }
    window.addEventListener("popstate", sync)
    return () => window.removeEventListener("popstate", sync)
  })

  const isFiltered = () =>
    locations().length + cameras().length + lenses().length > 0
  const clear = () => {
    setLocations([])
    setCameras([])
    setLenses([])
  }

  return (
    <Preferences preferences={[photoSize]}>
      <div class="flex items-center justify-end gap-3 mb-2 px-2 text-xs text-text-secondary">
        <Show when={isFiltered()}>
          <span class="truncate">
            {[...locations(), ...cameras(), ...lenses()].join("、")}
          </span>
          <button
            type="button"
            class="shrink-0 underline cursor-pointer hover:text-foreground"
            onClick={clear}
          >
            解除
          </button>
        </Show>
        <span class="shrink-0" aria-live="polite">
          {visible().length}枚
        </span>
        <Popover>
          <PopoverTrigger class="shrink-0 h-auto p-1 border-0 bg-transparent text-xs font-normal text-text-secondary cursor-pointer hover:text-foreground data-open:text-foreground">
            絞り込み・表示
          </PopoverTrigger>
          <PopoverContent
            align="end"
            class="w-72 max-w-[calc(100vw-1rem)] flex flex-col items-stretch gap-3"
          >
            <PopoverTitle class="sr-only">絞り込み・表示</PopoverTitle>
            <LocationCombobox
              options={toOptions(props.photos.map((photo) => photo.location))}
              value={locations()}
              onChange={setLocations}
            />
            <FilterSelect
              label="カメラ"
              options={toOptions(props.photos.map((photo) => photo.camera))}
              value={cameras()}
              onChange={setCameras}
            />
            <FilterSelect
              label="レンズ"
              options={toOptions(props.photos.map((photo) => photo.lens))}
              value={lenses()}
              onChange={setLenses}
            />
            <Segments
              label="並び順"
              options={orders}
              value={order()}
              onChange={setOrder}
            />
            <Segments
              label="写真の大きさ"
              options={sizes}
              value={size().value}
              onChange={(value) => photoSize.set(value)}
            />
          </PopoverContent>
        </Popover>
      </div>

      <ul class="photo-columns gap-3">
        <For each={visible()}>
          {(photo, index) => (
            <PhotoCard
              photo={photo}
              sizes={imageSizes[size().value]}
              priority={photo === props.photos[0]}
              onOpen={() => open(index())}
            />
          )}
        </For>
      </ul>

      <Viewer
        photos={visible()}
        index={viewing()}
        onIndexChange={change}
        finalFocus={lastViewed}
        onClosed={() => {
          history.scrollRestoration = "auto"
        }}
      />
    </Preferences>
  )
}
