export default [
  { ignores: ['dist/**', 'node_modules/**', '.astro/**', 'test-results/**'] },
  {
    files: ['**/*.mjs', '**/*.js'],
    rules: {
      'no-unused-vars': 'error',
      'no-unreachable': 'error',
      'no-dupe-keys': 'error',
      'no-fallthrough': 'error',
      'no-constant-condition': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }]
    }
  }
];
