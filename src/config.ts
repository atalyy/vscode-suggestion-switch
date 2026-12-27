import * as v from "vscode";
import { keys, Slot, Storage, Key } from "./session";

const { workspace: w, ConfigurationTarget: T } = v;
export function configuration(state: v.Memento, global: boolean) {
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
      await state.update("sessions", data);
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
  return { db, slots };
}
