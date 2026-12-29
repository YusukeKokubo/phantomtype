import type { JSX } from "@solidjs/web"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/solid/accordion"
import { For } from "solid-js"

/** 複数の行を同時に開ける、開閉式の一覧 */
export function Disclosure<T>(props: {
  items: T[]
  id: (item: T) => string
  defaultOpen?: string[]
  itemClass?: string
  color?: (item: T) => string | undefined
  header: (item: T) => JSX.Element
  children: (item: T) => JSX.Element
}) {
  return (
    <Accordion
      multiple
      hiddenUntilFound
      defaultValue={props.defaultOpen ?? []}
      class="flex flex-col gap-3"
    >
      <For each={props.items}>
        {(item) => (
          <AccordionItem
            value={props.id(item)}
            class={props.itemClass}
            style={{ "border-left-color": props.color?.(item) }}
          >
            <AccordionHeader class="m-0">
              <AccordionTrigger class="w-full flex items-center gap-4 p-4 text-left text-base cursor-pointer">
                {props.header(item)}
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>{props.children(item)}</AccordionPanel>
          </AccordionItem>
        )}
      </For>
    </Accordion>
  )
}
