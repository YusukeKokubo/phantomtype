import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/solid/segmented-control"
import { For } from "solid-js"

export function Segments<T extends string>(props: {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <SegmentedControl
      aria-label={props.label}
      value={props.value}
      onValueChange={(value) => {
        const next = props.options.find((option) => option.value === value)
        if (next) props.onChange(next.value)
      }}
    >
      <SegmentedControlIndicator />
      <For each={props.options}>
        {(option) => (
          <SegmentedControlItem value={option.value}>
            {option.label}
          </SegmentedControlItem>
        )}
      </For>
    </SegmentedControl>
  )
}
