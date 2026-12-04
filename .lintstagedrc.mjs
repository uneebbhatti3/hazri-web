const config = {
  "*.{ts,tsx,js,jsx,mjs}": [
    "prettier --write",
    "eslint --max-warnings=0 --no-warn-ignored",
  ],
  "*.{json,md,css,yml,yaml}": "prettier --write",
};

export default config;
