module.exports = {
    root: true,
    ignorePatterns: [
        '**/dist/**',
        '**/node_modules/**'
    ],
    overrides: [
        // TypeScript files across all three packages
        {
            files: ['**/*.ts', '**/*.tsx'],
            parser: '@typescript-eslint/parser',
            parserOptions: {
                tsconfigRootDir: __dirname,
                // point to EACH package's tsconfig
                project: [
                    './bulbazar-libs/tsconfig.json',
                    './bulbazar-server/tsconfig.json',
                    './bulbazar-frontend/tsconfig.json'
                ],
                sourceType: 'module'
            },
            plugins: ['@typescript-eslint'],
            extends: [
                'eslint:recommended',
                'plugin:@typescript-eslint/recommended-type-checked',
                'plugin:@typescript-eslint/stylistic-type-checked'
            ],
            rules: {
                // add your prefs here
            }
        },
        // Plain JS config (if you have any .js files)
        {
            files: ['**/*.js'],
            extends: ['eslint:recommended']
        }
    ]
};
