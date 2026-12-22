const lintStagedConfig = {
  '*.{js,mjs,cjs,ts,tsx}': ['eslint --max-warnings=0 --no-warn-ignored', 'prettier --write'],
  '*.{json,css,yml,yaml,md,mdx}': ['prettier --write'],
};

export default lintStagedConfig;
