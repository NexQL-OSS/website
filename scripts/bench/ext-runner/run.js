// Runs inside VS Code's extension host. Started by bench-ext.py.
const vscode = require('vscode');
const fs = require('fs');
const ID = 'ric-v.postgres-explorer';
const sleep = (n) => new Promise((r) => setTimeout(r, n));
const mb = () => +(process.memoryUsage().rss / 1048576).toFixed(1);

const RESULT = 'application/vnd.postgres-notebook.result';

// Puts `text` in cell 1 (cell 0 carries NexQL's connection header), runs it, and
// stops the clock when VS Code reports the cell finished with its rows attached.
async function cell(editor, text) {
  const nb = editor.notebook;
  const edit = new vscode.WorkspaceEdit();
  edit.set(nb.uri, [vscode.NotebookEdit.replaceCells(new vscode.NotebookRange(1, nb.cellCount),
    [new vscode.NotebookCellData(vscode.NotebookCellKind.Code, text, 'sql')])]);
  await vscode.workspace.applyEdit(edit);
  await sleep(250);
  const target = nb.cellAt(1);
  const result = () => target.outputs.flatMap((o) => o.items).find((i) => i.mime === RESULT);
  let ended = 0;
  const done = new Promise((ok, no) => {
    const timer = setTimeout(() => { sub.dispose(); no(new Error('cell timed out: ' + text + ' ' + JSON.stringify(target.outputs.map((o) => o.items.map((i) => i.mime + Buffer.from(i.data).toString().slice(0, 300)))))); }, 20000);
    const sub = vscode.workspace.onDidChangeNotebookDocument((e) => {
      if (e.notebook !== nb || !target.executionSummary || target.executionSummary.success === undefined || !result()) return;
      ended = performance.now(); clearTimeout(timer); sub.dispose(); ok();
    });
  });
  const t = performance.now();
  vscode.commands.executeCommand('notebook.cell.execute', { ranges: [{ start: 1, end: 2 }], document: nb.uri });
  await done;
  const data = JSON.parse(Buffer.from(result().data).toString());
  if (!data.success) throw new Error('query failed: ' + text + ' ' + JSON.stringify(data).slice(0, 400));
  return { ms: ended - t, rows: data.rows.length, server_ms: data.executionTime * 1000, sample: JSON.stringify(data.rows[0]) };
}

exports.run = async () => {
  const out = {};
  try {
    const ext = vscode.extensions.getExtension(ID);
    if (!ext) throw new Error('extension not installed');
    out.version = ext.packageJSON.version;
    await sleep(4000); // let VS Code settle
    out.active_before_use = ext.isActive;
    out.rss_before_mb = mb();
    let t = performance.now();
    await ext.activate();
    out.activate_ms = performance.now() - t;
    await sleep(3000);
    out.rss_after_activate_mb = mb();

    const data = new vscode.NotebookData([new vscode.NotebookCellData(vscode.NotebookCellKind.Markup, 'bench', 'markdown')]);
    data.metadata = { connectionId: 'bench', databaseName: 'mcpbench' };
    const nb = await vscode.workspace.openNotebookDocument('postgres-notebook', data);
    const editor = await vscode.window.showNotebookDocument(nb);
    await sleep(1500);
    const first = await cell(editor, 'SELECT 1 AS one');
    out.first = first;
    out.first_query_ms = first.ms;
    out.one_row_ms = [];
    out.grid_page_ms = [];
    for (let i = 0; i < 10; i++) {
      const r = await cell(editor, `SELECT id, status, total FROM shop.orders WHERE id = ${1000 + i}`);
      out.one_row_ms.push(r.ms);
      if (r.rows !== 1) throw new Error('expected 1 row, got ' + r.rows);
      out.last = r;
    }
    for (let i = 0; i < 10; i++) {
      const r = await cell(editor, `SELECT * FROM shop.orders WHERE id > ${1000 + i}`);
      out.grid_page_ms.push(r.ms);
      // NexQL adds LIMIT 1000 and fetches the grid page by page; the first page holds 100 rows.
      if (r.rows !== 100) throw new Error('expected a first page of 100 rows, got ' + r.rows);
      out.last_grid = r;
    }
    out.rss_after_queries_mb = mb();
  } catch (e) { out.error = String(e && e.stack || e); }
  fs.writeFileSync(process.env.BENCH_OUT, JSON.stringify(out, null, 1));
  if (process.env.BENCH_HOLD) await sleep(+process.env.BENCH_HOLD);
};
