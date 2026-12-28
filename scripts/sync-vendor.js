const fs = require("fs");
const path = require("path");

const rootDir = path.join(__dirname, "..");
const vendorDir = path.join(rootDir, "vendor");

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyFile(source, destination) {
  ensureDir(path.dirname(destination));
  fs.copyFileSync(source, destination);
}

function copyDir(sourceDir, destinationDir) {
  if (!fs.existsSync(sourceDir)) {
    console.warn(`Skipping missing source directory: ${sourceDir}`);
    return;
  }

  ensureDir(destinationDir);

  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const sourcePath = path.join(sourceDir, entry.name);
    const destinationPath = path.join(destinationDir, entry.name);

    if (entry.isDirectory()) {
      copyDir(sourcePath, destinationPath);
    } else {
      copyFile(sourcePath, destinationPath);
    }
  }
}

const fontAwesomeSource = path.join(rootDir, "node_modules", "@fortawesome", "fontawesome-free");
const bootstrapSource = path.join(rootDir, "node_modules", "bootstrap", "dist");

copyDir(path.join(fontAwesomeSource, "css"), path.join(vendorDir, "fontawesome", "css"));
copyDir(path.join(fontAwesomeSource, "webfonts"), path.join(vendorDir, "fontawesome", "webfonts"));
copyDir(path.join(bootstrapSource, "css"), path.join(vendorDir, "bootstrap", "css"));
copyDir(path.join(bootstrapSource, "js"), path.join(vendorDir, "bootstrap", "js"));

console.log("Vendor assets synced from node_modules.");
