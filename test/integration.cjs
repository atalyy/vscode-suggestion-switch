const v = require("vscode"),
  assert = require("node:assert/strict");
const { paused, keys } = require("../out/session");
exports.run = async () => {
  const { workspace: w, ConfigurationTarget: T } = v;
  const cmd = (id) => v.commands.executeCommand("suggestionSwitch." + id);
  await v.extensions.getExtension("atalyy.vscode-suggestion-switch").activate();
  const editor = () => w.getConfiguration("editor");
  const js = () => w.getConfiguration("editor", { languageId: "javascript" });
  const local = () =>
    w.getConfiguration("editor", {
      uri: w.workspaceFolders[1].uri,
      languageId: "javascript",
    });
  const original = { other: "on", comments: "off", strings: "on" };
  if (process.env.SWITCH_PHASE === "pause") {
    await w
      .getConfiguration("suggestionSwitch")
      .update("notifications", false, T.Workspace);
    await editor().update("quickSuggestions", original, T.Workspace);
    await js().update("suggestOnTriggerCharacters", true, T.Global, true);
    await js().update("tabCompletion", "onlySnippets", T.Workspace, true);
    await local().update(
      "parameterHints.enabled",
      true,
      T.WorkspaceFolder,
      true,
    );
    await local().update(
      "snippetSuggestions",
      "bottom",
      T.WorkspaceFolder,
      false,
    );
    await cmd("disable");
    assert.equal(local().get("parameterHints.enabled"), false);
    assert.equal(local().get("snippetSuggestions"), "none");
    for (const key of keys)
      assert.deepEqual(editor().get(key), paused[key], key);
    assert.equal(js().get("tabCompletion"), "off");
    assert.equal(js().get("suggestOnTriggerCharacters"), false);
    await editor().update("snippetSuggestions", "top", T.Workspace);
    console.log("PASS pause and language precedence");
  } else {
    assert.equal(editor().get("wordBasedSuggestions"), "off");
    await cmd("toggle");
    assert.equal(local().get("parameterHints.enabled"), true);
    assert.equal(local().get("snippetSuggestions"), "bottom");
    assert.deepEqual(
      editor().inspect("quickSuggestions").workspaceValue,
      original,
    );
    assert.equal(
      editor().inspect("wordBasedSuggestions").workspaceValue,
      undefined,
    );
    assert.equal(editor().get("snippetSuggestions"), "top");
    assert.equal(
      js().inspect("tabCompletion").workspaceLanguageValue,
      "onlySnippets",
    );
    assert.equal(
      js().inspect("suggestOnTriggerCharacters").workspaceLanguageValue,
      undefined,
    );
    assert.equal(js().get("suggestOnTriggerCharacters"), true);
    await Promise.all(Array.from({ length: 4 }, () => cmd("toggle")));
    assert.deepEqual(editor().get("quickSuggestions"), original);
    console.log("PASS restart, user edits, restore and rapid toggle");
  }
};
