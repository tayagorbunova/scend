import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import vitest from "@vitest/eslint-plugin";
import sharedConfig from "taya-dev-standards/eslint";

const REACT_ARIA_IMPORTS = {
  group: [
    "react-aria-components",
    "react-aria",
    "react-stately",
    "@react-aria/*",
    "@react-stately/*",
  ],
  message: "Use React Aria only inside src/ui; import the ui component instead.",
};

const FEATURE_INTERNAL_IMPORTS = {
  group: ["@/features/*/*", "!@/features/*/server"],
  message:
    "Import a feature through @/features/<name>, or @/features/<name>/server for server-only code.",
};

const FEATURE_IMPORTS = {
  group: ["@/features", "@/features/*"],
  message: "Shared code in src/ui, src/lib and src/components never imports features.",
};

const SHARED_COMPONENT_IMPORTS = {
  group: ["@/components", "@/components/*"],
  message: "src/ui and src/lib never import src/components.",
};

const SERVER_ONLY_IMPORTS = {
  group: ["server-only", "next/headers", "@/lib/api/request-from-server"],
  message: "src/components must work in client components; keep server-only code in features.",
};

const NEXT_LINK_IMPORTS = {
  group: ["next/link"],
  message: "Use AppLink from @/ui/app-link: it opens panels through the browser history.",
};

function restrictImports(...patterns) {
  return { "no-restricted-imports": ["error", { patterns }] };
}

const JSX_ID_LITERAL =
  "JSXAttribute[name.name='id'] > Literal, JSXAttribute[name.name='id'] > JSXExpressionContainer > Literal";

export default defineConfig(
  globalIgnores([
    "**/dist/",
    "**/.next/",
    "**/coverage/",
    "**/next-env.d.ts",
    "prototype/",
    ".claude/worktrees/",
    ".superpowers/",
  ]),

  {
    files: ["apps/web/**/*.{js,mjs,ts,tsx}"],
    extends: [nextVitals, nextTs],
    settings: {
      next: { rootDir: "apps/web" },
    },
    rules: {
      "@next/next/no-html-link-for-pages": "off",
    },
  },

  sharedConfig,

  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-deprecated": "error",
    },
  },

  {
    settings: {
      "import-x/resolver-next": [
        createTypeScriptImportResolver({
          project: ["apps/*/tsconfig.json", "packages/*/tsconfig.json"],
          noWarnOnMultipleProjects: true,
        }),
      ],
    },
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXExpressionContainer > ConditionalExpression",
          message: "Choose JSX content with if/else before return instead of a ternary.",
        },
        {
          selector: JSX_ID_LITERAL,
          message: "Generate element ids with useId.",
        },
      ],
    },
  },

  {
    files: ["apps/web/src/app/**"],
    rules: {
      "check-file/folder-naming-convention": ["error", { "**/": "NEXT_JS_APP_ROUTER_CASE" }],
    },
  },

  {
    files: ["apps/web/.storybook/**"],
    rules: {
      "check-file/folder-naming-convention": "off",
    },
  },

  {
    files: ["apps/web/**/*.{ts,tsx}"],
    ignores: ["apps/web/src/ui/**", "apps/web/src/lib/**", "apps/web/src/components/**"],
    rules: restrictImports(REACT_ARIA_IMPORTS, FEATURE_INTERNAL_IMPORTS, NEXT_LINK_IMPORTS),
  },

  {
    files: ["apps/web/src/lib/**/*.{ts,tsx}"],
    rules: restrictImports(
      REACT_ARIA_IMPORTS,
      FEATURE_IMPORTS,
      SHARED_COMPONENT_IMPORTS,
      NEXT_LINK_IMPORTS,
    ),
  },

  {
    files: ["apps/web/src/ui/**/*.{ts,tsx}"],
    rules: restrictImports(FEATURE_IMPORTS, SHARED_COMPONENT_IMPORTS, NEXT_LINK_IMPORTS),
  },

  {
    files: ["apps/web/src/ui/app-link/**/*.{ts,tsx}"],
    rules: restrictImports(FEATURE_IMPORTS, SHARED_COMPONENT_IMPORTS),
  },

  {
    files: ["apps/web/src/components/**/*.{ts,tsx}"],
    rules: restrictImports(
      REACT_ARIA_IMPORTS,
      FEATURE_IMPORTS,
      SERVER_ONLY_IMPORTS,
      NEXT_LINK_IMPORTS,
    ),
  },

  {
    files: ["**/*.{spec,e2e-spec,test}.{ts,tsx}"],
    extends: [vitest.configs.recommended],
    rules: {
      "vitest/no-disabled-tests": "error",
    },
  },
);
