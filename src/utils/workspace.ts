import { VirtualFile } from "../types";

export interface CompileWorkspaceOptions {
  injectConsoleInterceptor?: boolean;
}

const SANDBOX_CONSOLE_INTERCEPTOR_SCRIPT = `
        <script id="aegis-console-interceptor">
          (function() {
            const originalLog = console.log;
            const originalError = console.error;
            const originalWarn = console.warn;

            function sendToParent(type, args) {
              window.parent.postMessage({
                source: "aegis-sandbox-log",
                type: type,
                message: args.map(arg => {
                  if (typeof arg === "object") {
                    try { return JSON.stringify(arg); } catch(e) { return String(arg); }
                  }
                  return String(arg);
                }).join(" ")
              }, "*");
            }

            console.log = function(...args) {
              originalLog.apply(console, args);
              sendToParent("info", args);
            };
            console.error = function(...args) {
              originalError.apply(console, args);
              sendToParent("error", args);
            };
            console.warn = function(...args) {
              originalWarn.apply(console, args);
              sendToParent("warn", args);
            };

            window.addEventListener("error", function(e) {
              sendToParent("error", [e.message + " at " + e.filename + ":" + e.lineno]);
            });
          })();
        </script>
      `;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Compiles virtual workspace files into a single self-contained HTML string
 * by inlining CSS and JS files into index.html.
 */
export function compileWorkspaceHtml(
  files: VirtualFile[],
  options: CompileWorkspaceOptions = {}
): string {
  const indexFile = files.find((f) => f.path === "index.html");
  if (!indexFile) {
    throw new Error("index.html was not found inside the workspace!");
  }

  let combinedHTML = indexFile.content;

  // Inline stylesheets
  files.forEach((file) => {
    if (file.path.endsWith(".css")) {
      const styleTag = `<style id="aegis-inlined-${file.path}">\n${file.content}\n</style>`;
      const escapedPath = escapeRegExp(file.path);
      const linkRegex = new RegExp(`<link[^>]*href=["']${escapedPath}["'][^>]*>`, "gi");
      if (linkRegex.test(combinedHTML)) {
        combinedHTML = combinedHTML.replace(linkRegex, () => styleTag);
      } else if (combinedHTML.includes("</head>")) {
        combinedHTML = combinedHTML.replace("</head>", () => `${styleTag}\n</head>`);
      } else {
        combinedHTML = `${styleTag}\n${combinedHTML}`;
      }
    }
  });

  // Optionally inject sandbox console interceptor
  if (options.injectConsoleInterceptor) {
    if (combinedHTML.includes("<head>")) {
      combinedHTML = combinedHTML.replace("<head>", () => `<head>\n${SANDBOX_CONSOLE_INTERCEPTOR_SCRIPT}`);
    } else {
      combinedHTML = `${SANDBOX_CONSOLE_INTERCEPTOR_SCRIPT}\n${combinedHTML}`;
    }
  }

  // Inline scripts
  files.forEach((file) => {
    if (file.path.endsWith(".js") && file.path !== "index.html") {
      const scriptTag = `<script id="aegis-inlined-${file.path}">\n${file.content}\n</script>`;
      const escapedPath = escapeRegExp(file.path);
      const scriptRegex = new RegExp(
        `<script[^>]*src=["']${escapedPath}["'][^>]*>\\s*</script>|<script[^>]*src=["']${escapedPath}["'][^>]*>`,
        "gi"
      );
      if (scriptRegex.test(combinedHTML)) {
        combinedHTML = combinedHTML.replace(scriptRegex, () => scriptTag);
      } else if (combinedHTML.includes("</body>")) {
        combinedHTML = combinedHTML.replace("</body>", () => `${scriptTag}\n</body>`);
      } else {
        combinedHTML = `${combinedHTML}\n${scriptTag}`;
      }
    }
  });

  return combinedHTML;
}
