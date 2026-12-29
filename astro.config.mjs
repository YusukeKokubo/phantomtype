import { defineConfig } from 'astro/config'
import solid from '@astrojs/solid-js'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://phantomtype.com',
  output: 'static',
  trailingSlash: 'never',
  integrations: [solid()],
  vite: {
    // 事前バンドルすると @ui-sdk/solid が読む core と別の実体になり、開発サーバーで部品が例外を投げる
    optimizeDeps: { exclude: ['@ui-sdk/core'] },
    plugins: [tailwindcss()],
  },
})
