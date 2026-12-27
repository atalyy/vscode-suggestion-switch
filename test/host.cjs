const { runTests } = require("@vscode/test-electron");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
async function main() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "switch-test-"));
  const folder = path.join(temp, "fixture");
  fs.mkdirSync(folder);
  const second = path.join(temp, "second");
  fs.mkdirSync(second);
  const workspace = path.join(temp, "fixture.code-workspace");
  fs.writeFileSync(
    workspace,
    JSON.stringify({ folders: [{ path: folder }, { path: second }] }),
  );
  const vscodeExecutablePath = process.env.VSCODE_EXECUTABLE_PATH;
  for (const phase of ["pause", "restore"]) {
    await runTests({
      vscodeExecutablePath,
      extensionDevelopmentPath: path.resolve(__dirname, ".."),
      extensionTestsPath: require.resolve("./integration.cjs"),
      extensionTestsEnv: { SWITCH_PHASE: phase },
      launchArgs: [
        workspace,
        "--disable-extensions",
        "--disable-workspace-trust",
        "--disable-gpu",
        "--skip-welcome",
        "--skip-release-notes",
        "--user-data-dir=" + path.join(temp, "profile"),
        "--extensions-dir=" + path.join(temp, "extensions"),
      ],
    });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
