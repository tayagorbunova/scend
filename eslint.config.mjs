import js from "@eslint/js";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import checkFile from "eslint-plugin-check-file";
import { importX } from "eslint-plugin-import-x";
import vitest from "@vitest/eslint-plugin";
import tseslint from "typescript-eslint";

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
  group: ["@/features/*/*"],
  message: "Import a feature through its index: @/features/<name>.",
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

function restrictImports(...patterns) {
  return { "no-restricted-imports": ["error", { patterns }] };
}

const JSX_ID_LITERAL =
  "JSXAttribute[name.name='id'] > Literal, JSXAttribute[name.name='id'] > JSXExpressionContainer > Literal";

export default defineConfig(
  globalIgnores(["**/dist/", "**/.next/", "**/coverage/", "**/next-env.d.ts", "prototype/"]),

  js.configs.recommended,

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

  prettier,

  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-use-before-define": [
        "error",
        { functions: true, classes: true, variables: true },
      ],
    },
  },

  {
    plugins: {
      "check-file": checkFile,
      "import-x": importX,
    },
    settings: {
      "import-x/parsers": { "@typescript-eslint/parser": [".ts", ".tsx"] },
      "import-x/resolver-next": [
        createTypeScriptImportResolver({
          project: ["apps/*/tsconfig.json", "packages/*/tsconfig.json"],
          noWarnOnMultipleProjects: true,
        }),
      ],
    },
    rules: {
      curly: ["error", "all"],
      "no-nested-ternary": "error",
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
      "import-x/no-cycle": "error",
      "check-file/filename-naming-convention": [
        "error",
        { "**/*.{ts,tsx,js,mjs}": "KEBAB_CASE" },
        { ignoreMiddleExtensions: true },
      ],
      "check-file/folder-naming-convention": ["error", { "**/": "KEBAB_CASE" }],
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
    rules: restrictImports(REACT_ARIA_IMPORTS, FEATURE_INTERNAL_IMPORTS),
  },

  {
    files: ["apps/web/src/lib/**/*.{ts,tsx}"],
    rules: restrictImports(REACT_ARIA_IMPORTS, FEATURE_IMPORTS, SHARED_COMPONENT_IMPORTS),
  },

  {
    files: ["apps/web/src/ui/**/*.{ts,tsx}"],
    rules: restrictImports(FEATURE_IMPORTS, SHARED_COMPONENT_IMPORTS),
  },

  {
    files: ["apps/web/src/components/**/*.{ts,tsx}"],
    rules: restrictImports(REACT_ARIA_IMPORTS, FEATURE_IMPORTS, SERVER_ONLY_IMPORTS),
  },

  {
    files: ["**/*.{spec,e2e-spec,test}.{ts,tsx}"],
    extends: [vitest.configs.recommended],
    rules: {
      "vitest/no-disabled-tests": "error",
    },
  },
);
