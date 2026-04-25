import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const scanPaths = [
  "src/App.vue",
  "src/main.js",
  "src/app",
  "src/design-system",
  "src/pages/account",
  "src/pages/profile",
  "src/pages/content",
  "src/pages/workspace",
  "src/pages/chat",
  "src/pages/public",
  "src/features",
  "src/widgets",
  "src/entities",
  "src/shared",
  "src/store"
];

const sourceExtensions = new Set([".js", ".jsx", ".ts", ".tsx", ".vue", ".mjs", ".cjs"]);

const ruleDefinitions = [
  {
    name: "legacy-root-pages",
    message: "Root-level @/pages/* imports are forbidden. Use account|profile|content|workspace|chat|public pages only.",
    pattern: /@\/pages\/(?!account\/|profile\/|content\/|workspace\/|chat\/|public\/)[^"'`\s)]+/g
  },
  {
    name: "views",
    message: "@/views/* imports are forbidden.",
    pattern: /@\/views\/[^"'`\s)]+/g
  },
  {
    name: "legacy-api",
    message: "@/api/* imports are forbidden inside migrated areas.",
    pattern: /@\/api\/[^"'`\s)]+/g
  },
  {
    name: "legacy-components",
    message: "@/components/* imports are forbidden inside migrated areas.",
    pattern: /@\/components\/[^"'`\s)]+/g
  },
  {
    name: "legacy-utils",
    message: "@/utils/* imports are forbidden. Use @/shared/lib/* or feature-local utilities.",
    pattern: /@\/utils\/[^"'`\s)]+/g
  },
  {
    name: "legacy-composables",
    message: "@/composables/* imports are forbidden. Move shared logic to @/shared/lib or feature-local modules.",
    pattern: /@\/composables\/[^"'`\s)]+/g
  },
  {
    name: "legacy-router-bridge",
    message: "@/router imports are forbidden. Use @/app/router instead.",
    pattern: /@\/router(?:\/[^"'`\s)]+)?/g
  },
  {
    name: "legacy-api-relative-parent",
    message: "Relative imports into src/api/* are forbidden.",
    pattern: /(?:\.\.\/)+api\/[^"'`\s)]+/g
  },
  {
    name: "legacy-api-relative-current",
    message: "Relative imports into src/api/* are forbidden.",
    pattern: /\.\/api\/[^"'`\s)]+/g
  },
  {
    name: "legacy-assistant-store",
    message: "@/store/assistantStore imports are forbidden.",
    pattern: /@\/store\/assistantStore(?:\.[^"'`\s)]+)?/g
  },
  {
    name: "legacy-root-store",
    message: "@/store default store imports are forbidden. Use @/store/notification or feature stores.",
    pattern: /@\/store(?!\/notification(?:\.[^"'`\s)]+)?)(?:\/[^"'`\s)]+)?/g
  },
  {
    name: "legacy-chat-bridge",
    message: "@/shared/bridges/useLegacyChatStore imports are forbidden.",
    pattern: /@\/shared\/bridges\/useLegacyChatStore(?:\.[^"'`\s)]+)?/g
  },
  {
    name: "vuex",
    message: "vuex imports are forbidden.",
    pattern: /["']vuex["']/g
  },
  {
    name: "vuex-persistedstate",
    message: "vuex-persistedstate imports are forbidden.",
    pattern: /["']vuex-persistedstate["']/g
  }
];

const collectedFiles = [];
const violations = [];

const toPosix = (targetPath) => targetPath.split(path.sep).join("/");

const collect = (relativePath) => {
  const absolutePath = path.join(rootDir, relativePath);
  if (!fs.existsSync(absolutePath)) {
    return;
  }

  const stat = fs.statSync(absolutePath);
  if (stat.isFile()) {
    if (sourceExtensions.has(path.extname(relativePath))) {
      collectedFiles.push(path.relative(rootDir, absolutePath));
    }
    return;
  }

  for (const entry of fs.readdirSync(absolutePath, { withFileTypes: true })) {
    const nextRelativePath = path.join(relativePath, entry.name);
    if (entry.isDirectory()) {
      collect(nextRelativePath);
      continue;
    }

    if (!sourceExtensions.has(path.extname(entry.name))) {
      continue;
    }

    collectedFiles.push(path.relative(rootDir, path.join(absolutePath, entry.name)));
  }
};

for (const targetPath of scanPaths) {
  collect(targetPath);
}

for (const relativeFile of collectedFiles.sort()) {
  const absoluteFile = path.join(rootDir, relativeFile);
  const content = fs.readFileSync(absoluteFile, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, index) => {
    for (const rule of ruleDefinitions) {
      const matches = line.matchAll(rule.pattern);
      for (const match of matches) {
        violations.push({
          file: toPosix(relativeFile),
          line: index + 1,
          match: match[0],
          rule: rule.message
        });
      }
    }
  });
}

if (violations.length > 0) {
  console.error("Refactor boundary check failed.");
  for (const violation of violations) {
    console.error(`- ${violation.file}:${violation.line} ${violation.match}`);
    console.error(`  ${violation.rule}`);
  }
  process.exit(1);
}

console.log(`Refactor boundary check passed. Checked ${collectedFiles.length} files.`);
