import * as v from "vscode";
import { configuration } from "./config";
import { Session, Key, keys, countdown } from "./session";

const { workspace: w, window: ui, commands } = v;
const settings = () => w.getConfiguration("suggestionSwitch");
function t(en: string, tr: string) {
  const lang = settings().get("language", "auto" as string);
  return (lang === "auto" ? v.env.language : lang).startsWith("tr") ? tr : en;
}
let active: Session | undefined;
export async function activate(ctx: v.ExtensionContext) {
  const global = !w.workspaceFile && !w.workspaceFolders?.length;
  const state = global ? ctx.globalState : ctx.workspaceState;
  const { db, slots } = configuration(state, global);
  const session = (active = new Session(db, state.get("sessions", [])));
  const bar = ui.createStatusBarItem("switch", v.StatusBarAlignment.Right, 100);
  bar.name = "Suggestion Switch";
  bar.command = "suggestionSwitch.toggle";
  const language = () => ui.activeTextEditor?.document.languageId;
  const types = () => settings().get<Key[]>("types", keys);
  let suppressed: string | undefined;
  function render() {
    const layer = session.top;
    const exam = layer?.mode === "exam";
    const title = exam
      ? t("Exam Mode", "Sınav Modu")
      : layer
        ? t("Suggestions OFF", "Öneriler KAPALI")
        : t("Suggestions ON", "Öneriler AÇIK");
    const timer = layer?.deadline
      ? " " + countdown(layer.deadline - Date.now())
      : "";
    bar.text =
      (exam ? "$(watch)" : layer ? "$(bell-slash)" : "$(lightbulb)") +
      " " +
      title +
      timer;
    bar.tooltip = exam
      ? t(
          "Click to stop practice and restore the previous mode.",
          "Çalışmayı bitirip önceki moda dönmek için tıkla.",
        )
      : layer
        ? t(
            "Click to restore your suggestion settings.",
            "Öneri ayarlarını geri yüklemek için tıkla.",
          )
        : t(
            "Click to pause automatic suggestions.",
            "Otomatik önerileri kapatmak için tıkla.",
          );
    if (settings().get("statusBar", true)) bar.show();
    else bar.hide();
    return title + timer;
  }
  function run(job: () => Promise<void>, notify = true) {
    return session.enqueue(async () => {
      try {
        await job();
        const text = render();
        if (notify && settings().get("notifications", true))
          void ui.showInformationMessage(text);
      } catch (error) {
        render();
        void ui.showErrorMessage(
          t(
            "Suggestion Switch failed. Retry Restore Original Settings. ",
            "İşlem başarısız. Özgün Ayarları Geri Yükle komutunu tekrar deneyin. ",
          ) + String(error),
        );
        throw error;
      }
    });
  }
  async function automatic() {
    const lang = language();
    if (suppressed !== lang) suppressed = undefined;
    const wanted =
      lang &&
      lang !== suppressed &&
      settings().get<string[]>("languages", []).includes(lang)
        ? lang
        : undefined;
    if (session.top?.mode === "auto" && session.top.lang !== wanted)
      await session.pop();
    if (!session.top && wanted)
      await session.pause("auto", slots(types(), wanted), undefined, wanted);
  }
  async function restore() {
    suppressed = language();
    await session.clear();
  }
  async function disable() {
    if (session.top?.mode === "off") return;
    await restore();
    await session.pause("off", slots(types()));
  }
  async function stop() {
    if (session.top?.mode === "exam") {
      await session.pop();
      await automatic();
    }
  }
  function register(name: string, fn: () => Promise<unknown>) {
    ctx.subscriptions.push(
      commands.registerCommand("suggestionSwitch." + name, fn),
    );
  }
  register("toggle", () =>
    run(() =>
      session.top?.mode === "exam"
        ? stop()
        : session.top
          ? restore()
          : disable(),
    ),
  );
  register("restore", () => run(restore));
  register("enable", () => run(restore));
  register("disable", () => run(disable));
  register("stopExam", () => run(stop));
  register("openSettings", async () =>
    commands.executeCommand(
      "workbench.action.openSettings",
      "@ext:atalyy.vscode-suggestion-switch",
    ),
  );
  register("startExam", async () => {
    const pick = await ui.showQuickPick(
      [30, 60, 90, 0].map((minutes) => ({
        minutes,
        label: minutes
          ? minutes + t(" minutes", " dakika")
          : t("Unlimited", "Süresiz"),
      })),
      {
        title: t(
          "Exam Mode · Practice only. Manual suggestions may remain available.",
          "Sınav Modu · Yalnızca pratik içindir. Manuel öneriler kullanılabilir.",
        ),
        placeHolder: t(
          "Choose a duration. This is not secure exam supervision.",
          "Süre seçin. Bu mod güvenli sınav denetimi sağlamaz.",
        ),
      },
    );
    if (pick)
      await run(async () => {
        if (session.top?.mode === "exam") await session.pop();
        await session.pause(
          "exam",
          slots(keys),
          pick.minutes ? Date.now() + pick.minutes * 60000 : undefined,
        );
      });
  });
  const background = () => void run(automatic, false).catch(() => {});
  let expiring = false;
  const timer = setInterval(() => {
    const deadline = session.top?.deadline;
    if (!deadline) return;
    render();
    if (deadline <= Date.now() && !expiring) {
      expiring = true;
      void run(async () => {
        if ((session.top?.deadline ?? Infinity) <= Date.now()) await stop();
      }).then(
        () => {
          expiring = false;
        },
        () => {
          setTimeout(() => {
            expiring = false;
          }, 30000);
        },
      );
    }
  }, 1000);
  ctx.subscriptions.push(
    bar,
    { dispose: () => clearInterval(timer) },
    ui.onDidChangeActiveTextEditor(background),
    w.onDidOpenTextDocument((doc) => {
      if (doc === ui.activeTextEditor?.document) background();
    }),
    w.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("suggestionSwitch")) background();
    }),
  );
  await run(async () => {
    await session.recover(Date.now());
    await automatic();
  }, false).catch(() => {});
}
export function deactivate() {
  return active?.enqueue(async () => {});
}
