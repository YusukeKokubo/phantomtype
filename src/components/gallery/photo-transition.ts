/** 一覧の写真とビューアの写真をつなげて動かすための、共通の view-transition-name */
export const PHOTO_TRANSITION_NAME = "viewer-photo"

const DECODE_TIMEOUT_MS = 300

/** 写真が表示できる状態になるまで待つ。遅い回線で画面が止まらないよう、上限を設ける */
export async function waitForPhoto(image: HTMLImageElement | null) {
  await Promise.race([
    image?.decode().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, DECODE_TIMEOUT_MS)),
  ])
}

/**
 * update による画面の切り替えを、写真がつながって見えるように動かす。
 * from は切り替え前、to は切り替え後に写真を表示している一覧の要素
 */
export function transitionPhoto(options: {
  from?: HTMLElement | null
  to?: () => HTMLElement | null
  update: () => void | Promise<void>
}) {
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    options.update()
    return
  }
  const from = options.from
  if (from) from.style.viewTransitionName = PHOTO_TRANSITION_NAME
  let to: HTMLElement | null = null
  const transition = document.startViewTransition(async () => {
    if (from) from.style.viewTransitionName = ""
    await options.update()
    to = options.to?.() ?? null
    if (to) to.style.viewTransitionName = PHOTO_TRANSITION_NAME
  })
  // 続けて操作すると前の動きは打ち切られ、ready が失敗する
  transition.ready.catch(() => {})
  transition.finished.finally(() => {
    if (to) to.style.viewTransitionName = ""
  })
}
