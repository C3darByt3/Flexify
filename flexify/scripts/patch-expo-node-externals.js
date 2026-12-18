// Fixes Expo SDK 50 on Node 22+ / Windows where builtinModules includes "node:sea",
// "node:sqlite", etc., causing mkdir('.expo/metro/externals/node:sea') to fail with ENOENT.
const fs = require("fs");
const path = require("path");

const target = path.join(
  __dirname,
  "..",
  "node_modules",
  "@expo",
  "cli",
  "build",
  "src",
  "start",
  "server",
  "metro",
  "externals.js"
);

if (!fs.existsSync(target)) {
  process.exit(0);
}

const content = fs.readFileSync(target, "utf8");
const original = "/^_|^(internal|v8|node-inspect)\\/|\\//";
const patched = "/^_|^(internal|v8|node-inspect)\\/|\\/|^node:/";

if (content.includes(patched)) {
  process.exit(0);
}

if (content.includes(original)) {
  fs.writeFileSync(target, content.replace(original, patched), "utf8");
  console.log("Patched @expo/cli externals.js for Node 22+ compatibility on Windows.");
}
