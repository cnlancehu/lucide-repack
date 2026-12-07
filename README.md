# Lucide Repack

A minimal repack of [Lucide](https://lucide.dev/) for Astro and Svelte.

**This is a public project intended for private use.** It is maintained primarily for my own projects, with no guarantees of compatibility, stability, or long-term support.

## Design

Lucide represents icons as structured data and renders them through a generic icon component. For frameworks like Astro and Svelte, this introduces an unnecessary layer of abstraction for SVG structures that are already known at build time.

Lucide Repack generates native components directly from `lucide-static`:

- Native SVG components for Astro and standalone components for Svelte
- Static SVG markup
- Native SVG attributes
- No library-specific SVG classes (e.g. `lucide-*`)

### Comparison

The official Lucide Svelte package renders icons from structured data (simplified):

```svelte
<script>
    const iconData = [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "m12 5 7 7-7 7" }]
    ];
</script>

<svg {...iconAttributes}>
    {#each iconData as [tag, attrs]}
        <svelte:element this={tag} {...attrs} />
    {/each}
</svg>
```

Lucide Repack generates the SVG markup directly:

```svelte
<script lang="ts">
    import type { SvelteHTMLElements } from "svelte/elements";

    let props: SvelteHTMLElements["svg"] = $props();
</script>

<svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    {...props}
>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
</svg>
```

The same approach applies to Astro, where icons are shipped directly as `.svg` files and handled by Astro's native SVG component support.

The goal is simple: let the framework compile SVG markup rather than interpret icon data at runtime.

## Packages

| Package                                                                         | Description                                 |
| ------------------------------------------------------------------------------- | ------------------------------------------- |
| [`@lucide/astro`](https://git.lance.hk/Lance/-/packages/npm/@lucide%2Fastro/)   | Native SVG components for Astro             |
| [`@lucide/svelte`](https://git.lance.hk/Lance/-/packages/npm/@lucide%2Fsvelte/) | Native Svelte components                    |
| [`@lucide/vite`](https://git.lance.hk/Lance/-/packages/npm/@lucide%2Fvite/)     | On-demand icon import optimization for Vite |

## Installation

As these packages are primarily intended for my own use, I host them on my self-hosted Git server for convenience.

Configure the package registry in `.npmrc`:

```ini
@lucide:registry=https://git.lance.hk/api/packages/Lance/npm/
```

Install the desired packages:

```sh
bun add @lucide/astro @lucide/svelte
bun add -d @lucide/vite
```

## Usage

### Astro

```astro
---
import { ArrowRight } from "@lucide/astro";
---

<ArrowRight />
```

### Svelte

```svelte
<script lang="ts">
    import { ArrowRight } from "@lucide/svelte";
</script>

<ArrowRight />
```

### Vite

The optional Vite plugin transforms named imports into individual imports, avoiding unnecessary module processing during development.

```ts
import lucide from "@lucide/vite";

export default {
    plugins: [lucide()],
};
```

Individual imports are also supported without the plugin:

```ts
import ArrowRight from "@lucide/astro/ArrowRight";
```

## Building

Bun is required to build this project.

```sh
bun install
bun run build
```

All icon components are generated from `lucide-static`. No additional SVG optimization is performed, as they are good enough I think.

## License

Icons are derived from [Lucide](https://github.com/lucide-icons/lucide) and remain subject to the [ISC License](https://lucide.dev/license).
