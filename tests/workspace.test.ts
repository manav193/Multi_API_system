import { describe, it, expect } from "vitest";
import { compileWorkspaceHtml } from "../src/utils/workspace.js";
import { VirtualFile } from "../src/types.js";

describe("Workspace HTML Compiler", () => {
  const sampleFiles: VirtualFile[] = [
    {
      path: "index.html",
      language: "html",
      content: `<!DOCTYPE html>
<html>
<head>
  <title>Test</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Hello</h1>
  <script src="script.js"></script>
</body>
</html>`,
    },
    {
      path: "style.css",
      language: "css",
      content: "body { color: red; }",
    },
    {
      path: "script.js",
      language: "javascript",
      content: "console.log('hi');",
    },
  ];

  it("throws when index.html is missing", () => {
    expect(() =>
      compileWorkspaceHtml([{ path: "style.css", language: "css", content: "body {}" }])
    ).toThrow("index.html was not found inside the workspace!");
  });

  it("compiles a clean standalone HTML bundle without the sandbox console interceptor by default", () => {
    const html = compileWorkspaceHtml(sampleFiles);
    expect(html).toContain('<style id="aegis-inlined-style.css">\nbody { color: red; }\n</style>');
    expect(html).toContain('<script id="aegis-inlined-script.js">\nconsole.log(\'hi\');\n</script>');
    expect(html).not.toContain('<link rel="stylesheet" href="style.css">');
    expect(html).not.toContain('<script src="script.js"></script>');
    expect(html).not.toContain("aegis-console-interceptor");
  });

  it("injects the sandbox console interceptor when injectConsoleInterceptor is true", () => {
    const html = compileWorkspaceHtml(sampleFiles, { injectConsoleInterceptor: true });
    expect(html).toContain('id="aegis-console-interceptor"');
    expect(html).toContain("aegis-sandbox-log");
  });

  it("appends unlinked CSS before </head> and unlinked JS before </body>", () => {
    const files: VirtualFile[] = [
      {
        path: "index.html",
        language: "html",
        content: "<html><head></head><body><p>App</p></body></html>",
      },
      {
        path: "extra.css",
        language: "css",
        content: "p { margin: 0; }",
      },
      {
        path: "extra.js",
        language: "javascript",
        content: "const x = 1;",
      },
    ];

    const html = compileWorkspaceHtml(files);
    expect(html).toContain('<style id="aegis-inlined-extra.css">\np { margin: 0; }\n</style>\n</head>');
    expect(html).toContain('<script id="aegis-inlined-extra.js">\nconst x = 1;\n</script>\n</body>');
  });

  it("preserves special regex characters in filenames and $ sequences in file contents", () => {
    const files: VirtualFile[] = [
      {
        path: "index.html",
        language: "html",
        content: `<html><head><link rel="stylesheet" href="app+v1.min.css"></head><body><script src="app.v1.js"></script></body></html>`,
      },
      {
        path: "app+v1.min.css",
        language: "css",
        content: `.price::before { content: "$$100 $&"; }`,
      },
      {
        path: "app.v1.js",
        language: "javascript",
        content: `const template = "Price: $$100 $& $1";`,
      },
    ];

    const html = compileWorkspaceHtml(files);
    expect(html).toContain('content: "$$100 $&";');
    expect(html).toContain('const template = "Price: $$100 $& $1";');
  });
});
