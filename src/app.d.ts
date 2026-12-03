// See https://svelte.dev/docs/kit/types#app.d.ts
/// <reference types="svelte" />
/// <reference types="vite/client" />

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			/** 当前登录的用户，没登录是 null（hooks.server.ts 里设置） */
			user: import('$lib/server/auth').AuthUser | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
