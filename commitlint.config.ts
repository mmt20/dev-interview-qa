const config = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'perf', 'refactor', 'docs', 'test', 'ci', 'chore', 'build', 'revert'],
    ],
    'subject-case': [0],
    'body-max-line-length': [0],
  },
};

export default config;
