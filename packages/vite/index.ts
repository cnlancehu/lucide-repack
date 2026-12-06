import type { Plugin } from "vite";

const packages = new Set(["@lucide/astro", "@lucide/svelte"]);

export default function lucide(): Plugin {
    return {
        name: "lucide:optimize-imports",
        enforce: "post",

        transform(code, id) {
            if (!code.includes("@lucide/")) return;

            if (!/\.(?:astro|svelte|mdx|[cm]?[jt]sx?)(?:\?|$)/.test(id)) {
                return;
            }

            const ast = this.parse(code);

            for (const node of [...ast.body].reverse()) {
                if (node.type !== "ImportDeclaration") continue;

                const pkg = node.source.value;

                if (!packages.has(pkg)) continue;
                if (!node.specifiers.length) continue;

                const imports: string[] = [];

                for (const specifier of node.specifiers) {
                    if (specifier.type !== "ImportSpecifier") {
                        imports.length = 0;
                        break;
                    }

                    const name =
                        specifier.imported.type === "Identifier"
                            ? specifier.imported.name
                            : specifier.imported.value;

                    imports.push(`import ${specifier.local.name} from "${pkg}/${name}";`);
                }

                if (!imports.length) continue;

                code = code.slice(0, node.start) + imports.join("\n") + code.slice(node.end);
            }

            return {
                code,
                map: null,
            };
        },
    };
}
