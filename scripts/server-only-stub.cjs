const M = require("module");
const orig = M._resolveFilename;
M._resolveFilename = function (req, ...rest) {
  if (req === "server-only") return require.resolve("./server-only-empty.cjs");
  return orig.call(this, req, ...rest);
};
