export interface TimelineEntry {
	date: string // ISO 8601 format (YYYY-MM-DD) - 開始日
	endDate?: string | "Now" // ISO 8601 format (YYYY-MM-DD) または "Now" - 終了日（オプション）
	title: string
	image?: string // 画像URL（相対パスまたは絶対URL）
	color?: string // アクセントカラー（#RRGGBB）
}

export interface GalleryEntry {
	title: string
	url: string
	image?: string // 画像URL（相対パスまたは絶対URL）
	imageText?: string // 画像の代わりに表示するテキスト（image が優先）
}
