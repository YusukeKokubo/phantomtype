import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/solid/select"
import { For } from "solid-js"

export type Option = { value: string; label: string }

export function FilterSelect(props: {
  label: string
  options: Option[]
  value: string[]
  onChange: (value: string[]) => void
}) {
  return (
    <Select
      multiple
      items={props.options}
      value={props.value}
      onValueChange={props.onChange}
    >
      <SelectTrigger aria-label={props.label}>
        <SelectValue>
          {() =>
            props.value.length === 0
              ? props.label
              : `${props.label}: ${props.value.length}件`
          }
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <For each={props.options}>
          {(option) => (
            <SelectItem value={option.value}>
              {option.label}
              <SelectItemIndicator />
            </SelectItem>
          )}
        </For>
      </SelectContent>
    </Select>
  )
}
