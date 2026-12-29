import {
  createColorScheme,
  createLocalStorage,
  createPreference,
} from "@ui-sdk/core"

export const colorScheme = createColorScheme({
  storage: createLocalStorage("color-scheme"),
  global: true,
})

export const photoSize = createPreference({
  values: ["large", "medium", "small"],
  defaultValue: "medium",
  attribute: "data-photo-size",
  storage: createLocalStorage("photo-size"),
})
