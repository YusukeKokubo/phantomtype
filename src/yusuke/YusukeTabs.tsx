import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/solid/tabs"
import { createSignal, For, onSettled, Show } from "solid-js"
import { Disclosure } from "./Disclosure"
import { personalEntries } from "./personal-data"
import { formatYearMonth, getRelativeTime } from "./utils"

export type Career = {
  id: string
  title: string
  period: string
  url?: string
  image?: string
  color?: string
  html: string
}

export type Writing = {
  date: string
  title: string
  url: string
  platform?: { name: string; icon: string }
}

export type WritingYear = { year: string; isRecent: boolean; items: Writing[] }

const tabs = [
  { value: "career", label: "Career" },
  { value: "personal", label: "Personal work" },
  { value: "writing", label: "Writing" },
]

const cardClass = "bg-surface border border-border rounded-lg"

function CareerPanel(props: { careers: Career[] }) {
  return (
    <Disclosure
      items={props.careers}
      id={(career) => career.id}
      itemClass={`${cardClass} border-l-4`}
      color={(career) => career.color ?? "#6B7280"}
      header={(career) => (
        <>
          <span class="w-20 h-9 shrink-0">
            <Show when={career.image}>
              {(image) => (
                <img
                  src={image()}
                  alt=""
                  class="w-full h-full object-contain bg-white rounded px-2 py-1"
                  loading="lazy"
                />
              )}
            </Show>
          </span>
          <span class="flex-1 min-w-0">
            <span class="block font-medium text-foreground">
              {career.title}
            </span>
            <span class="block text-sm text-text-secondary">
              {career.period}
            </span>
          </span>
        </>
      )}
    >
      {(career) => (
        <div class="p-6 border-t border-border">
          <Show when={career.url}>
            {(url) => (
              <a
                href={url()}
                target="_blank"
                rel="noopener"
                class="block mb-5 underline"
              >
                {new URL(url()).host}
              </a>
            )}
          </Show>
          <div
            class="prose dark:prose-invert max-w-none [&>:first-child]:mt-0"
            innerHTML={career.html}
          />
        </div>
      )}
    </Disclosure>
  )
}

function PersonalPanel() {
  return (
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <For each={personalEntries}>
        {(entry) => (
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            class={`${cardClass} overflow-hidden hover:shadow-lg transition-shadow`}
          >
            <div class="w-full aspect-video bg-surface-variant flex items-center justify-center">
              <Show
                when={entry.image}
                fallback={
                  <span class="text-3xl font-bold">{entry.imageText}</span>
                }
              >
                {(image) => (
                  <img
                    src={image()}
                    alt=""
                    class="w-full h-full object-cover"
                    loading="lazy"
                  />
                )}
              </Show>
            </div>
            <div class="p-4 font-medium text-lg">{entry.title}</div>
          </a>
        )}
      </For>
    </div>
  )
}

function WritingPanel(props: { years: WritingYear[] }) {
  // ビルド時に計算すると日がたつにつれてずれるため、開いた時点の日付で計算する
  const [mounted, setMounted] = createSignal(false)
  onSettled(() => {
    setMounted(true)
  })
  return (
    <Disclosure
      items={props.years}
      id={(group) => group.year}
      defaultOpen={props.years.filter((y) => y.isRecent).map((y) => y.year)}
      header={(group) => (
        <span class="flex-1 text-2xl font-bold">{group.year}</span>
      )}
    >
      {(group) => (
        <ul class="flex flex-col gap-3 pb-4">
          <For each={group.items}>
            {(item) => (
              <li>
                <a
                  href={item.url}
                  target={item.platform && "_blank"}
                  rel={item.platform && "noopener noreferrer"}
                  class={`${cardClass} flex items-center gap-4 p-4 hover:shadow-lg transition-shadow`}
                >
                  <Show
                    when={item.platform}
                    fallback={
                      <span class="w-8 shrink-0 text-xs text-text-secondary">
                        メモ
                      </span>
                    }
                  >
                    {(platform) => (
                      <img
                        src={platform().icon}
                        alt={platform().name}
                        class="size-8 shrink-0 object-contain"
                      />
                    )}
                  </Show>
                  <span class="min-w-0">
                    <span class="block font-semibold">{item.title}</span>
                    <time
                      datetime={item.date}
                      class="text-sm text-text-secondary"
                    >
                      {formatYearMonth(item.date)}
                      {mounted() ? `・${getRelativeTime(item.date)}` : ""}
                    </time>
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>
      )}
    </Disclosure>
  )
}

export default function YusukeTabs(props: {
  careers: Career[]
  years: WritingYear[]
}) {
  const [tab, setTab] = createSignal("career")
  onSettled(() => {
    // #notes は、タブに分ける前の Writing へのリンク
    const hash = location.hash.slice(1).replace(/^notes$/, "writing")
    if (tabs.some((t) => t.value === hash)) setTab(hash)
  })
  return (
    <Tabs
      value={tab()}
      hiddenUntilFound
      onValueChange={(value) => {
        if (value === null) return
        setTab(value)
        history.replaceState(history.state, "", `#${value}`)
      }}
    >
      <TabsList aria-label="プロフィールの内容">
        <For each={tabs}>
          {(t) => (
            <TabsTab value={t.value} class="text-base">
              {t.label}
            </TabsTab>
          )}
        </For>
      </TabsList>
      <TabsPanel value="career">
        <CareerPanel careers={props.careers} />
      </TabsPanel>
      <TabsPanel value="personal">
        <PersonalPanel />
      </TabsPanel>
      <TabsPanel value="writing">
        <WritingPanel years={props.years} />
      </TabsPanel>
    </Tabs>
  )
}
