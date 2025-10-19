import MagicString from "magic-string";
import { type PreprocessorGroup } from "svelte/compiler";

const sveltePreserveHotReloadState: () => PreprocessorGroup = () => {
  return {
    name: "preserve-hot-reload-state",
    script: ({ content, filename }) => {
      if (filename == null || !filename.endsWith(".svelte")) {
        return;
      }
      const states = [...content.matchAll(/(\w+) = \$state/g)];
      const hmrFixBlocks = states.map(
        (match) => `
            if (import.meta.hot) {
                if (import.meta.hot.data.${match[1]} != null) {
                    ${match[1]} = import.meta.hot.data.${match[1]};
                }
                import.meta.hot.accept();
                import.meta.hot.dispose(() => {
                    import.meta.hot.data.${match[1]} = ${match[1]};
                });
            }
        `
      );
      if (hmrFixBlocks.length === 0) {
        return;
      }
      const result = new MagicString(content);
      result.append(hmrFixBlocks.join("\n"));
      return {
        code: result.toString(),
        map: result.generateMap({ source: filename }),
      };
    },
  };
};

export { sveltePreserveHotReloadState };
