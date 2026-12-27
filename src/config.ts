import * as v from "vscode";
import { keys, Slot, Storage, Key } from "./session";

const { workspace: w, ConfigurationTarget: T } = v;
export function configuration(directory: v.Uri, global: boolean) {
  const journal = v.Uri.joinPath(directory, "session.json");
  async function load() {
    try {
      return JSON.parse(
        Buffer.from(await w.fs.readFile(journal)).toString("utf8"),
      );
    } catch (e) {
      if (e instanceof v.FileSystemError && e.code === "FileNotFound")
        return [];
      throw e;
    }
  }
  const target = (s: Slot) =>
    global ? T.Global : s.folder ? T.WorkspaceFolder : T.Workspace;
  function scope(s: Slot) {
    const uri = s.folder ? v.Uri.parse(s.folder) : undefined;
    if (uri && !w.workspaceFolders?.some((f) => f.uri.toString() === s.folder))
      throw Error("Missing folder: " + s.folder);
    return w.getConfiguration(
      "editor",
      s.lang ? { uri, languageId: s.lang } : uri,
    );
  }
  const db: Storage = {
    async save(data) {
      // Wait for durable storage before editing configuration, even on immediate exit.
      await w.fs.createDirectory(directory);
      const temp = v.Uri.joinPath(directory, "session.tmp");
      await w.fs.writeFile(temp, Buffer.from(JSON.stringify(data)));
      await w.fs.rename(temp, journal, { overwrite: true });
    },
    read(s) {
      const info = scope(s).inspect(s.key);
      if (!info) throw Error("Unknown editor." + s.key);
      if (global) return s.lang ? info.globalLanguageValue : info.globalValue;
      if (s.folder)
        return s.lang
          ? info.workspaceFolderLanguageValue
          : info.workspaceFolderValue;
      return s.lang ? info.workspaceLanguageValue : info.workspaceValue;
    },
    async write(s, value) {
      await scope(s).update(s.key, value, target(s), !!s.lang);
    },
  };
  function slots(selected: Key[], only?: string) {
    const result: Slot[] = [];
    // Folder settings are a separate tier only in a multi-root workspace.
    const folders = w.workspaceFile ? (w.workspaceFolders ?? []) : [];
    for (const key of keys.filter((k) => selected.includes(k))) {
      const langs = new Set<string>();
      for (const folder of [
        undefined,
        ...folders.map((f) => f.uri.toString()),
      ]) {
        const base = { key, folder };
        if (!only && (!folder || db.read(base) !== undefined))
          result.push(base);
        for (const id of scope(base).inspect(key)?.languageIds ?? [])
          langs.add(id);
      }
      for (const lang of only ? [only] : langs) {
        const slot = { key, lang };
        const info = scope(slot).inspect(key)!;
        if (
          only ||
          info.defaultLanguageValue !== undefined ||
          info.globalLanguageValue !== undefined ||
          info.workspaceLanguageValue !== undefined
        )
          result.push(slot);
        for (const f of folders) {
          const local = { ...slot, folder: f.uri.toString() };
          if (db.read(local) !== undefined) result.push(local);
        }
      }
    }
    return result;
  }
  return { db, slots, load };
}
