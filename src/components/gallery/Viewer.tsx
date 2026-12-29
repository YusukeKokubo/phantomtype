import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/solid/carousel"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/solid/dialog"
import { createEffect, For, Show } from "solid-js"
import type { GalleryPhoto } from "../../lib/gallery"
import { Icon } from "../icons"
import { PHOTO_TRANSITION_NAME } from "./photo-transition"

const buttonClass =
  "p-2 rounded-full border-0 bg-black/50 text-white cursor-pointer hover:bg-white/20 data-disabled:opacity-30"

function PhotoInfo(props: { photo: GalleryPhoto }) {
  const rows = () =>
    [
      ["場所", props.photo.location],
      ["撮影日時", props.photo.takenAt],
      ["カメラ", props.photo.camera],
      ["レンズ", props.photo.lens],
      ["焦点距離", props.photo.focalLength],
      ["絞り", props.photo.fNumber],
      ["シャッター速度", props.photo.exposure],
      ["ISO", props.photo.iso],
    ].filter(([, value]) => value)
  return (
    <dl class="flex flex-wrap justify-center gap-x-4 gap-y-1 px-4 pt-3 pb-1 shrink-0 text-xs text-white/70">
      <For each={rows()}>
        {([label, value]) => (
          <div>
            <dt class="sr-only">{label}</dt>
            <dd>{value}</dd>
          </div>
        )}
      </For>
    </dl>
  )
}

function Thumbnails(props: {
  photos: GalleryPhoto[]
  index: number
  onSelect: (index: number) => void
}) {
  const buttons: HTMLButtonElement[] = []
  createEffect(
    () => props.index,
    (index) => {
      buttons[index]?.scrollIntoView({ block: "nearest", inline: "center" })
    },
  )
  return (
    <div class="flex gap-1 overflow-x-auto p-2 shrink-0 [scrollbar-width:none]!">
      <For each={props.photos}>
        {(photo, index) => (
          <button
            ref={(el: HTMLButtonElement) => {
              buttons[index()] = el
            }}
            type="button"
            aria-label={`${index() + 1}枚目 ${photo.name}`}
            aria-current={index() === props.index ? "true" : undefined}
            class="shrink-0 size-12 bg-cover bg-center cursor-pointer opacity-40 hover:opacity-80 aria-[current=true]:opacity-100 aria-[current=true]:outline-2 outline-white"
            style={{ "background-image": `url("${photo.thumb}")` }}
            onClick={() => props.onSelect(index())}
          />
        )}
      </For>
    </div>
  )
}

export function Viewer(props: {
  photos: GalleryPhoto[]
  /** 開いている写真の位置。閉じているときは null */
  index: number | null
  onIndexChange: (index: number | null) => void
  finalFocus: () => HTMLElement | null
  onClosed: () => void
}) {
  const index = () => props.index ?? 0
  return (
    <Dialog
      open={props.index !== null}
      onOpenChange={(open) => {
        if (!open) props.onIndexChange(null)
      }}
      onOpenChangeComplete={(open) => {
        if (!open) props.onClosed()
      }}
    >
      <DialogBackdrop class="bg-black" />
      <DialogContent
        initialFocus='[data-slot="carousel-viewport"]'
        finalFocus={props.finalFocus}
        class="fixed inset-0 m-0 p-0 w-screen h-dvh max-w-none max-h-none translate-none rounded-none border-0 bg-black text-white"
      >
        <Show when={props.photos[index()]}>
          {(photo) => (
            <Carousel
              aria-label="写真"
              class="flex flex-col items-stretch gap-0 h-full w-full max-w-none"
              page={index() + 1}
              onPageChange={(page) => props.onIndexChange(page - 1)}
            >
              <div class="flex items-center justify-between gap-4 p-2 shrink-0">
                <DialogTitle class="m-0 px-2 text-base font-normal truncate">
                  {photo().name}
                  <span class="ml-3 text-sm text-white/60">
                    {index() + 1} / {props.photos.length}
                  </span>
                </DialogTitle>
                <DialogClose aria-label="閉じる" class={buttonClass}>
                  <Icon name="close" />
                </DialogClose>
              </div>
              <div class="relative flex-1 min-h-0">
                <CarouselViewport class="h-full outline-none! [scrollbar-width:none]!">
                  <CarouselContent class="h-full gap-0">
                    <For each={props.photos}>
                      {(item, position) => (
                        <CarouselItem class="h-full flex items-center justify-center">
                          <Show when={Math.abs(position() - index()) <= 1}>
                            <img
                              src={item.full.src}
                              srcset={item.full.srcset}
                              sizes="100vw"
                              width={item.full.width}
                              height={item.full.height}
                              alt={item.alt}
                              draggable="false"
                              data-current-photo={
                                position() === props.index ? "" : undefined
                              }
                              style={{
                                "view-transition-name":
                                  position() === props.index
                                    ? PHOTO_TRANSITION_NAME
                                    : undefined,
                              }}
                              class="w-auto h-auto max-w-full max-h-full"
                            />
                          </Show>
                        </CarouselItem>
                      )}
                    </For>
                  </CarouselContent>
                </CarouselViewport>
                <CarouselPrevious
                  aria-label="前の写真"
                  class={`${buttonClass} absolute left-2 top-1/2 -translate-y-1/2`}
                >
                  <Icon name="left" />
                </CarouselPrevious>
                <CarouselNext
                  aria-label="次の写真"
                  class={`${buttonClass} absolute right-2 top-1/2 -translate-y-1/2`}
                >
                  <Icon name="right" />
                </CarouselNext>
              </div>
              <PhotoInfo photo={photo()} />
              <Thumbnails
                photos={props.photos}
                index={index()}
                onSelect={props.onIndexChange}
              />
            </Carousel>
          )}
        </Show>
      </DialogContent>
    </Dialog>
  )
}
