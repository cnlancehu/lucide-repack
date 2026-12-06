# Lucide Repack

A minimal repack of [Lucide](https://lucide.dev/) for Astro and Svelte.

**This is a public project intended for private use.** It is maintained primarily for my own projects, with no guarantees of compatibility, stability, or long-term support.

## Packages

| Package                                                                         | Description                                 |
| ------------------------------------------------------------------------------- | ------------------------------------------- |
| [`@lucide/astro`](https://git.lance.hk/Lance/-/packages/npm/@lucide%2Fastro/)   | Native SVG components for Astro             |
| [`@lucide/svelte`](https://git.lance.hk/Lance/-/packages/npm/@lucide%2Fsvelte/) | Native Svelte components                    |
| [`@lucide/vite`](https://git.lance.hk/Lance/-/packages/npm/@lucide%2Fvite/)     | On-demand icon import optimization for Vite |

## Design

- No library-specific SVG classes (e.g. `lucide-*`).
- Static SVG markup instead of runtime `{#each}` blocks.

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
