# Tommy cloud preview

This branch is isolated from the published game. No credentials, live database or personal save are included. Run `node test.mjs` here with Node 24. The harness exercises a local SQLite adapter for D1 and synthetic saves. It does not test Cloudflare propagation, browser storage policies or iOS.

## Before any authorised rollout

Keep the client and Worker together. Test first on a private staging origin with its own database, fake KV and synthetic chat. The key grants access to one world and paid chat. Use a dedicated trusted origin with no unrelated scripts or apps sharing session storage. Set ALLOWED_ORIGIN and the client endpoint to the matching deployment. Keep the random 32-byte base64url TOMMY_ACCESS_KEY in Worker secrets and the owner's password manager only. Keep the existing OPENAI_API_KEY secret. Missing credentials deny access. A browser keeps the key for the tab session. Rotate the secret to revoke it.

Bind a new empty D1 database as TOMMY_DB and apply schema.sql. Keep TOMMY_MEMORY bound to the original KV namespace. Preserve the two-minute schedule. Capture a recoverable private backup before migration. Keep the previous deployment available.

Use TOMMY_MODE=maintenance to pause requests and cron writes. Drain old requests and confirm KV has converged before switching to import. In import mode the scheduled handler alone copies and checks the frozen record, without logging it. Missing, malformed or differing records stop the import. Verify successful matching imports from the frozen source before enabling writes. Switch to active with the updated client. No public initializer exists. Reload the app and unlock using the access key. Old clients without authorization are rejected.

Before activation, rollback can resume the old deployment against unchanged KV. After any D1 write, freeze writes again and reconcile the latest D1 record before reverting. The KV snapshot is then stale. Never run both stores as independent writers.

A successful update must advance the exact savedAt revision it read. D1 checks that revision within the same transaction that replaces the chunks. The heartbeat and force requests obey the same rule. A conflict keeps the current record and the user must sync to reconcile changes. This protects the cloud revision from stale concurrent writes. It cannot guarantee recovery of every local change, including moves or edits that have no merge rule.
