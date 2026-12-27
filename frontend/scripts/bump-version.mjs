import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const versionPath = resolve(projectRoot, "version.json");
const packagePath = resolve(projectRoot, "package.json");

const version = JSON.parse(readFileSync(versionPath, "utf8"));
const packageJson = JSON.parse(readFileSync(packagePath, "utf8"));

function git(args, cwd = projectRoot) {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function listChangedFiles() {
  const gitRoot = git(["rev-parse", "--show-toplevel"]);
  if (!gitRoot) return [];

  const relativeVersionPath = relative(gitRoot, versionPath).replaceAll("\\", "/");
  const lastVersionCommit = git(
    ["log", "-1", "--format=%H", "--", relativeVersionPath],
    gitRoot,
  );
  const tracked = lastVersionCommit
    ? git(["diff", "--name-only", lastVersionCommit, "--"], gitRoot)
    : git(["diff", "--name-only", "HEAD", "--"], gitRoot);
  const untracked = git(
    ["ls-files", "--others", "--exclude-standard"],
    gitRoot,
  );

  return [...new Set(`${tracked}\n${untracked}`.split(/\r?\n/).filter(Boolean))];
}

function getBumpLevel(files) {
  const majorSignals = /(^|\/)(migrations?|database|schema|auth|routes?|router|api)(\/|\.|$)|package(?:-lock)?\.json$/i;
  const mediumSignals = /(^|\/)(src\/(pages|components|features|modules|store)|vite\.config|docker|\.github\/workflows)(\/|\.|$)/i;

  if (
    files.length >= 40 ||
    (files.length >= 20 && files.some((file) => majorSignals.test(file)))
  ) {
    return "major";
  }
  if (files.length >= 12 || files.some((file) => mediumSignals.test(file))) {
    return "medium";
  }
  return "minor";
}

const changedFiles = listChangedFiles();
const level = getBumpLevel(changedFiles);

if (level === "major") {
  version.major += 1;
  version.medium = 0;
  version.minor = 0;
} else if (level === "medium") {
  version.medium += 1;
  version.minor = 0;
} else {
  version.minor += 1;
}

version.build += 1;
version.builtAt = new Date().toISOString();

const appVersion = `${version.major}.${version.medium}.${version.minor}`;
packageJson.version = appVersion;

writeFileSync(versionPath, `${JSON.stringify(version, null, 2)}\n`);
writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`);

console.log(
  `Version bumped (${level}, ${changedFiles.length} changed files): ${appVersion} / build ${version.build} / ${version.builtAt}`,
);
