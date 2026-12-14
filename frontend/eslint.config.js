import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // `AuthContext.tsx` expone a propósito el provider y el hook `useAuth`
    // juntos: patrón estándar de React que Fast Refresh no necesita recargar.
    files: ['src/admin/context/AuthContext.tsx'],
    rules: {
      'react-refresh/only-export-components': ['error', { allowExportNames: ['useAuth'] }],
    },
  },
])
