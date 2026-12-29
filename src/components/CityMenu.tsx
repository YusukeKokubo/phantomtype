import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/solid/menu"
import { For } from "solid-js"
import { Icon } from "./icons"

export default function CityMenu(props: { city: string; cities: string[] }) {
  return (
    <Menu>
      <MenuTrigger
        aria-label="都市を選ぶ"
        class="w-auto p-2 flex items-center gap-2 uppercase cursor-pointer"
      >
        {props.city}
        <Icon name="menu" />
      </MenuTrigger>
      <MenuContent>
        <For each={props.cities}>
          {(city) => (
            <MenuItem
              value={city}
              class="uppercase"
              render={(item) => (
                <a
                  {...item}
                  href={`/${city}`}
                  aria-current={city === props.city ? "page" : undefined}
                />
              )}
            >
              {city}
            </MenuItem>
          )}
        </For>
      </MenuContent>
    </Menu>
  )
}
