import { mkdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const upstream = join(root, "node_modules/lucide-static");
const source = join(upstream, "icons");

const packages = {
    astro: join(root, "packages/astro"),
    svelte: join(root, "packages/svelte"),
};

const { version } = (await Bun.file(join(upstream, "package.json")).json()) as { version: string };

if (!version) {
    throw new Error("Missing upstream version");
}

console.log(`Building Lucide ${version}`);

function pascalCase(name: string): string {
    const camelCase = name.replace(/^([A-Z])|[\s-_]+(\w)?/g, (match, p1, p2) =>
        p1 ? p1.toLowerCase() : p2 ? p2.toUpperCase() : match,
    );

    return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
}

function normalize(svg: string): string {
    return new HTMLRewriter()
        .onDocument({
            comments(comment) {
                comment.remove();
            },
        })
        .on("svg", {
            element(el) {
                el.removeAttribute("class");
                el.setAttribute("width", "1em");
                el.setAttribute("height", "1em");
                el.setAttribute("aria-hidden", "true");
            },
        })
        .transform(svg)
        .trim();
}

function toSvelte(svg: string): string {
    const markup = svg.replace(/<svg\b[^>]*>/, (tag) => tag.slice(0, -1) + " {...props}>");

    return `<script lang="ts">
    import type { SvelteHTMLElements } from "svelte/elements";

    let props: SvelteHTMLElements["svg"] = $props();
</script>

${markup}
`;
}

async function preparePackage(dir: string, exports: string[], types: string[]) {
    const manifest = join(dir, "package.json");
    const pkg = await Bun.file(manifest).json();

    pkg.version = version;

    await Promise.all([
        Bun.write(manifest, JSON.stringify(pkg, null, 4) + "\n"),
        Bun.write(join(dir, "dist/index.js"), exports.join("\n") + "\n"),
        Bun.write(join(dir, "dist/index.d.ts"), types.join("\n") + "\n"),
    ]);

    console.log(`Prepared ${pkg.name}@${pkg.version}`);
}

// Discover icons.

const files = Object.keys(await Bun.file(join(upstream, "icon-nodes.json")).json())
    .sort()
    .map((name) => `${name}.svg`);

if (!files.length) {
    throw new Error("No upstream icons found");
}

// Clean output directories.

for (const dir of Object.values(packages)) {
    await rm(join(dir, "dist"), {
        recursive: true,
        force: true,
    });

    await mkdir(join(dir, "dist/icons"), {
        recursive: true,
    });
}

// Package entrypoints.

const astroExports: string[] = [];
const svelteExports: string[] = [];

const astroTypes = ['import type { SvgComponent } from "astro/types";', ""];

const svelteTypes = [
    'import type { Component } from "svelte";',
    'import type { SvelteHTMLElements } from "svelte/elements";',
    "",
];

const names = new Set<string>();

// Generate components.

for (const file of files) {
    const name = pascalCase(file.slice(0, -4));

    if (!/^[A-Za-z_$][\w$]*$/.test(name)) {
        throw new Error(`Invalid component name: ${name}`);
    }

    if (names.has(name)) {
        throw new Error(`Duplicate component name: ${name}`);
    }

    names.add(name);

    const svg = normalize(await Bun.file(join(source, file)).text());

    await Promise.all([
        Bun.write(join(packages.astro, "dist/icons", `${name}.svg`), svg + "\n"),
        Bun.write(join(packages.svelte, "dist/icons", `${name}.svelte`), toSvelte(svg)),
    ]);

    astroExports.push(`export { default as ${name} } from "./icons/${name}.svg";`);

    svelteExports.push(`export { default as ${name} } from "./icons/${name}.svelte";`);

    astroTypes.push(`export declare const ${name}: SvgComponent;`);

    svelteTypes.push(`export declare const ${name}: Component<SvelteHTMLElements["svg"]>;`);
}

// Prepare packages.

await Promise.all([
    preparePackage(packages.astro, astroExports, astroTypes),
    preparePackage(packages.svelte, svelteExports, svelteTypes),
]);

async function buildVitePlugin() {
    const dir = join(root, "packages/vite");
    const dist = join(dir, "dist");

    await rm(dist, {
        recursive: true,
        force: true,
    });

    const result = await Bun.build({
        entrypoints: [join(dir, "index.ts")],
        outdir: dist,
        target: "node",
        format: "esm",
        packages: "external",
        minify: false,
    });

    if (!result.success) {
        throw new AggregateError(result.logs, "Failed to build Vite plugin");
    }

    await Bun.write(
        join(dist, "index.d.ts"),
        `import type { Plugin } from "vite";

export default function lucide(): Plugin;
`,
    );

    console.log("Prepared @lucide/vite");
}

await buildVitePlugin();

console.log(`Generated ${names.size} icons for each target.`);
console.log("Ready to publish.");
