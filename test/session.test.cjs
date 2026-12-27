const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Session, countdown } = require("../out/session");
const a = { key: "tabCompletion" },
  b = { key: "snippetSuggestions", lang: "go", folder: "x" };
function setup() {
  const values = { tabCompletion: "on" };
  let saved = [];
  const db = {
    read: (s) => values[s.key],
    write: async (s, value) => {
      values[s.key] = value;
    },
    save: async (data) => {
      saved = JSON.parse(JSON.stringify(data));
    },
  };
  return {
    values,
    db,
    reload: () => new Session(db, saved),
    session: new Session(db),
  };
}
test("restore existing and absent values across restart", async () => {
  const { values, session, reload } = setup();
  await session.pause("off", [a, b]);
  const next = reload();
  assert.equal(next.top.mode, "off");
  await next.clear();
  assert.equal(values.tabCompletion, "on");
  assert.equal(values.snippetSuggestions, undefined);
});
test("keep manual changes", async () => {
  const { values, session } = setup();
  await session.pause("off", [a]);
  values.tabCompletion = "onlySnippets";
  await session.clear();
  assert.equal(values.tabCompletion, "onlySnippets");
});
test("serialize 50 rapid toggles", async () => {
  const { values, session } = setup();
  await Promise.all(
    Array.from({ length: 50 }, () =>
      session.enqueue(() =>
        session.top ? session.clear() : session.pause("off", [a]),
      ),
    ),
  );
  assert.equal(values.tabCompletion, "on");
});
for (const m of [30, 60, 90])
  test("restore underlying mode after " + m + " minutes", async () => {
    const { values, session, reload } = setup();
    const end = m * 60000;
    await session.pause("off", [a]);
    await session.pause("exam", [a, b], end);
    const next = reload();
    await next.recover(end - 1);
    assert.equal(next.top.mode, "exam");
    assert.equal(countdown(end), m + ":00");
    assert.equal(countdown(1), "00:01");
    await next.recover(end);
    assert.equal(next.top.mode, "off");
    assert.equal(values.tabCompletion, "off");
    assert.equal(values.snippetSuggestions, undefined);
  });
test("no deadline for unlimited exam", async () => {
  const { session } = setup();
  await session.pause("exam", [a]);
  await session.recover(Date.now() + 1e10);
  assert.equal(session.top.mode, "exam");
});
test("rollback after failed write", async () => {
  const { db, session, values } = setup();
  const write = db.write;
  db.write = async (s, v) => {
    if (s.lang) throw Error("denied");
    await write(s, v);
  };
  await assert.rejects(session.pause("auto", [a, b]), /denied/);
  assert.equal(values.tabCompletion, "on");
  assert.equal(session.top, undefined);
});
test("interrupted restore is retried at startup", async () => {
  const { db, session, values, reload } = setup();
  await session.pause("off", [a]);
  const write = db.write;
  db.write = async () => {
    throw Error("locked");
  };
  await assert.rejects(session.clear(), /locked/);
  db.write = write;
  await reload().recover(0);
  assert.equal(values.tabCompletion, "on");
});
