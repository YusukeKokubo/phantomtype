import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@ui-sdk/solid/menu"
import { Preferences, usePreference } from "@ui-sdk/solid/preferences"
import { For } from "solid-js"
import { colorScheme } from "../lib/preferences"
import { Icon } from "./icons"

const options = [
  { value: "system", label: "端末に合わせる" },
  { value: "light", label: "ライト" },
  { value: "dark", label: "ダーク" },
] as const

export default function ThemeMenu() {
  const state = usePreference(colorScheme)
  return (
    <Preferences preferences={[colorScheme]}>
      <Menu>
        <MenuTrigger aria-label="配色を選ぶ" class="p-2 cursor-pointer">
          <Icon name="sun" />
        </MenuTrigger>
        <MenuContent>
          <MenuRadioGroup
            aria-label="配色"
            value={state().value}
            onValueChange={(value) => {
              const next = options.find((option) => option.value === value)
              if (next) colorScheme.set(next.value)
            }}
          >
            <For each={options}>
              {(option) => (
                <MenuRadioItem value={option.value}>
                  <MenuItemIndicator />
                  {option.label}
                </MenuRadioItem>
              )}
            </For>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
    </Preferences>
  )
}
