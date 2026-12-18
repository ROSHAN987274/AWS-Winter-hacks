export default [
  {
    files: ['src/pages/citizen/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            '**/pages/volunteer/**',
            '**/pages/coordinator/**',
            '**/pages/admin/**',
          ],
        },
      ],
    },
  },
  {
    files: ['src/pages/volunteer/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            '**/pages/citizen/**',
            '**/pages/coordinator/**',
            '**/pages/admin/**',
          ],
        },
      ],
    },
  },
  {
    files: ['src/pages/coordinator/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            '**/pages/citizen/**',
            '**/pages/volunteer/**',
            '**/pages/admin/**',
          ],
        },
      ],
    },
  },
  {
    files: ['src/pages/admin/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            '**/pages/citizen/**',
            '**/pages/volunteer/**',
            '**/pages/coordinator/**',
          ],
        },
      ],
    },
  },
];
