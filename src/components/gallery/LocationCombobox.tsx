import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxValue,
} from "@ui-sdk/solid/combobox"
import { For } from "solid-js"
import type { Option } from "./FilterSelect"

export function LocationCombobox(props: {
  options: Option[]
  value: string[]
  onChange: (value: string[]) => void
}) {
  return (
    <Combobox
      multiple
      autoHighlight
      value={props.value}
      onValueChange={props.onChange}
      itemToLabel={(value: string) => value}
      announcement={(change) =>
        change.type === "removed"
          ? `${change.label} を外しました`
          : `${change.count}件`
      }
    >
      <ComboboxChips>
        <ComboboxValue>
          {() => (
            <For each={props.value}>
              {(location) => (
                <ComboboxChip value={location}>
                  {location}
                  <ComboboxChipRemove aria-label={`${location} を外す`} />
                </ComboboxChip>
              )}
            </For>
          )}
        </ComboboxValue>
        <ComboboxInput aria-label="場所" placeholder="場所で絞り込む" />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>該当する場所がありません</ComboboxEmpty>
        <ComboboxList>
          <For each={props.options}>
            {(option) => (
              <ComboboxItem value={option.value} label={option.label}>
                {option.label}
                <ComboboxItemIndicator />
              </ComboboxItem>
            )}
          </For>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
