import type { GalleryPhoto } from "../../lib/gallery"

export function PhotoCard(props: {
  photo: GalleryPhoto
  /** 画面幅に対する表示幅。ブラウザが読み込む画像の大きさを決める */
  sizes: string
  priority: boolean
  onOpen: () => void
}) {
  return (
    <li class="break-inside-avoid mb-3">
      <a
        id={props.photo.id}
        href={props.photo.href}
        aria-label={`${props.photo.alt}を見る`}
        class="block relative hover:opacity-90 transition-opacity scroll-mt-4"
        onClick={(event) => {
          // 新しいタブで開く操作は、リンクとしての動きに任せる
          if (event.metaKey || event.ctrlKey || event.shiftKey) return
          event.preventDefault()
          props.onOpen()
        }}
      >
        <img
          src={props.photo.card.src}
          srcset={props.photo.card.srcset}
          sizes={props.sizes}
          width={props.photo.card.width}
          height={props.photo.card.height}
          alt={props.photo.alt}
          loading={props.priority ? "eager" : "lazy"}
          fetchpriority={props.priority ? "high" : "auto"}
          class="w-full h-auto block bg-cover bg-center"
          style={{ "background-image": `url(${props.photo.lqip})` }}
        />
        <div class="p-2 text-xs font-light text-foreground absolute bottom-0 bg-surface-overlay">
          <div class="uppercase tracking-wider text-foreground/70">
            {props.photo.location}
          </div>
          <div>{props.photo.takenAt}</div>
        </div>
      </a>
    </li>
  )
}
