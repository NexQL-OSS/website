---
layout: ../../../sites/mcp/layouts/DocsLayout.astro
slug: safety
eyebrow: Guide · 02
title: Access modes and guardrails
description: What your assistant can do on its own, what it has to ask you for, and what always asks no matter which mode you pick.
---

Reading runs at once. **Anything that could change something waits for your yes**: your app shows a prompt with the statement, and nothing runs until you approve it. nexql-mcp checks this on every call. The assistant can't answer the prompt for you.

## The three modes

Every connection has an **access mode**. It decides what may run without asking once you've turned on [auto mode](#auto-mode).

| Mode | Reads | Changes to data | Schema changes and maintenance |
| --- | --- | --- | --- |
| `read` (default) | run | ask every time | ask every time |
| `write` | run | ask, or run in auto mode | ask every time |
| `admin` | run | ask, or run in auto mode | ask, or run in auto mode |

Set it with `--access-mode write`, `access_mode = "write"` in a profile, or the "Allow changes to data" switch in Claude Desktop.

Changes to data go through [`execute_sql`](/mcp/docs/tools/execute-sql), [`edit_row`](/mcp/docs/tools/edit-row) and [`import_data`](/mcp/docs/tools/import-data). Schema changes and server operations go through [`apply_ddl`](/mcp/docs/tools/apply-ddl), [`run_maintenance`](/mcp/docs/tools/run-maintenance) and [`terminate_query`](/mcp/docs/tools/terminate-query).

Asking the assistant to raise a profile's mode through [`save_profile`](/mcp/docs/tools/save-profile) needs `confirm_elevated_access: true` on the call, so it can't happen as a side effect.

A prompt you leave unanswered for five minutes counts as no.

**If your app can't show prompts**, the assistant has to show you the statement in the chat and call again with `approved_by_user: true`. That works only within the connection's access mode, so a `read` connection stays read-only in such an app.

## Auto mode

For work you don't want to watch, ask the assistant to stop asking. It calls [`set_approval_mode`](/mcp/docs/tools/set-approval-mode), you confirm once, and statements within the access mode run without a prompt for the rest of the session.

## Superusers are kept read-only

If the connection logs in as a database **superuser**, nexql-mcp warns you, and write or admin mode is turned back to `read`, so every change asks, unless you start it with `--i-know-what-im-doing`. The assistant is told why, so it can tell you.

A superuser can read files on the database server and run programs there. A prompt-injected query could misuse that. Connect as a role with only the rights it needs instead. This prints the SQL for a least-privilege read role:

```bash
npx -y nexql-mcp@latest profile readonly-role
```

```sql
CREATE ROLE nexql_readonly WITH LOGIN PASSWORD 'replace-with-a-secret';
GRANT pg_read_all_data TO nexql_readonly;
```

Add `--create` and it makes the role for you, using an admin connection once, and saves a read-only profile for it.

## What always asks

Some statements ask every time, whatever the access mode, and also in auto mode:

- Reading or listing files on the server: `pg_read_file`, `pg_ls_*`, large-object functions (`lo_*`), and `COPY` to or from a file or program.
- Reaching other servers: `dblink*`.
- Running SQL hidden in a string: `query_to_xml` and its siblings, `crosstab`.
- Writing to a table in `deny_tables`.
- SQL that can't be parsed, or is nested too deeply to check. If you approve it, you get a row count instead of rows, because masking can't follow it.

`run_select` and the other read tools refuse all of these outright. They also refuse functions that Postgres marks as able to change data, unless they're known to be harmless. If one of your own only reads, add it to `allow_functions` in the profile.

## Checks on changes

- **Read tools can't write.** Their queries run in a read-only transaction, whatever the access mode.
- **Transactions.** Changes run inside a transaction, and an error rolls everything back. A few statements can't, such as `VACUUM` and `CREATE INDEX CONCURRENTLY`.
- **Dry runs.** `dry_run: true` runs the change, shows before-and-after snapshots of the affected rows, then rolls back.
- **Lock warnings.** [`check_ddl_safety`](/mcp/docs/tools/check-ddl-safety) flags changes that would lock or rewrite a table and suggests the safer form. For `apply_ddl`, its findings are part of the prompt.

## Limits on every query

| Limit | Default | Change it with |
| --- | --- | --- |
| Rows returned | 50 per call, up to 500 | `max_rows` in a profile, or `--max-rows` (1 to 10,000) |
| Statement timeout | 30 seconds | `statement_timeout_ms` in a profile. A call can lower it. |
| Raised timeout for bulk writes | up to 10 minutes | `NEXQL_MCP_MAX_TIMEOUT_MS` |
| Result size | 20,000 characters | Results are cut, with a note saying so. |

## Narrowing what's visible

In a profile:

```toml
schemas = ["public", "billing"]   # only these schemas
deny_schemas = ["audit"]          # never these
deny_tables = ["auth.*", "public.api_keys"]
```

Denied tables don't appear in searches, and queries that name them are refused. A view or function that reads one isn't covered: for tables that must stay closed, revoke access in Postgres too. In Claude Desktop, the install form's schema list sets `schemas`. On the command line it's `--schemas public,billing`.

`--tools` (see [Tool sets](/mcp/docs/tool-sets)) controls how many tools the assistant *sees*. It's a context-size setting, not a security boundary: your approval and the access mode decide what runs.
