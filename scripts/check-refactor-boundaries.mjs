import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const scanDirs = [
  "src/app/router/routes",
  "src/pages/account",
  "src/pages/profile",
  "src/pages/content",
  "src/pages/workspace",
  "src/pages/chat",
  "src/features",
  "src/widgets",
  "src/entities"
];

const sourceExtensions = new Set([".js", ".jsx", ".ts", ".tsx", ".vue", ".mjs", ".cjs"]);

const ruleDefinitions = [
  {
    name: "legacy-root-pages",
    message: "Root-level @/pages/* imports are forbidden. Use account|profile|content|workspace|chat pages only.",
    pattern: /@\/pages\/(?!account\/|profile\/|content\/|workspace\/|chat\/)[^"'`\s)]+/g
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
    name: "components-layout",
    message: "Do not fall back to retired components/layout imports.",
    pattern: /@\/components\/layout\/[^"'`\s)]+/g
  },
  {
    name: "components-article",
    message: "Do not fall back to retired components/article imports.",
    pattern: /@\/components\/article\/[^"'`\s)]+/g
  },
  {
    name: "components-common",
    message: "Do not fall back to retired components/common imports.",
    pattern: /@\/components\/common\/[^"'`\s)]+/g
  },
  {
    name: "components-quote",
    message: "Do not fall back to retired components/quote imports.",
    pattern: /@\/components\/quote\/[^"'`\s)]+/g
  },
  {
    name: "favorite-list",
    message: "Do not fall back to the retired FavoriteList component.",
    pattern: /@\/components\/FavoriteList\.vue/g
  },
  {
    name: "line-chart",
    message: "Do not fall back to the retired LineChart component.",
    pattern: /@\/components\/LineChart\.vue/g
  },
  {
    name: "share-link",
    message: "Do not fall back to the retired ShareLink component.",
    pattern: /@\/components\/ShareLink\.vue/g
  },
  {
    name: "report-feature",
    message: "Do not fall back to the retired ReportFeature component.",
    pattern: /@\/components\/ReportFeature\.vue/g
  },
  {
    name: "account-security-modal",
    message: "Do not fall back to the retired AccountSecurityModal component.",
    pattern: /@\/components\/AccountSecurityModal\.vue/g
  },
  {
    name: "modal",
    message: "Do not fall back to the retired Modal component.",
    pattern: /@\/components\/Modal\.vue/g
  },
  {
    name: "custom-confirm-dialog",
    message: "Do not fall back to the retired CustomConfirmDialog component.",
    pattern: /@\/components\/CustomConfirmDialog\.vue/g
  },
  {
    name: "content-data-modal",
    message: "Do not fall back to the retired ContentDataModal component.",
    pattern: /@\/components\/ContentDataModal\.vue/g
  },
  {
    name: "edit-profile-modal",
    message: "Do not fall back to the retired EditProfileModal component.",
    pattern: /@\/components\/EditProfileModal\.vue/g
  }
];

const collectedFiles = [];
const violations = [];

const toPosix = (targetPath) => targetPath.split(path.sep).join("/");

const walk = (relativeDir) => {
  const absoluteDir = path.join(rootDir, relativeDir);
  if (!fs.existsSync(absoluteDir)) {
    return;
  }

  for (const entry of fs.readdirSync(absoluteDir, { withFileTypes: true })) {
    const absolutePath = path.join(absoluteDir, entry.name);
    if (entry.isDirectory()) {
      walk(path.join(relativeDir, entry.name));
      continue;
    }

    if (!sourceExtensions.has(path.extname(entry.name))) {
      continue;
    }

    collectedFiles.push(path.relative(rootDir, absolutePath));
  }
};

for (const dir of scanDirs) {
  walk(dir);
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
