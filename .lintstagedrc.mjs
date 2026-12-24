import path from "node:path";

// Windows caps a command line at about 8,191 characters. Absolute paths with
// "(app)" folders overflow it on big commits, so pass repo-relative paths in
// batches of 25.
const BATCH = 25;

const run = (cmd) => (files) => {
  const rel = files.map((f) => JSON.stringify(path.relative(process.cwd(), f)));
  const commands = [];
  for (let i = 0; i < rel.length; i += BATCH)
    commands.push(`${cmd} ${rel.slice(i, i + BATCH).join(" ")}`);
  return commands;
};

const config = {
  "*.{ts,tsx,js,jsx,mjs}": [
    run("prettier --write"),
    run("eslint --max-warnings=0 --no-warn-ignored"),
  ],
  "*.{json,md,css,yml,yaml}": run("prettier --write"),
};

export default config;
