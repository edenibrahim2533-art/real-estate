# Backup and Restore Drill

**Date:** 29 December 2026
**Database:** PostgreSQL 16 (local, same schema as Neon production)
**Proposal item:** Phase 1 §06 — Backups (restore drill evidence)

## Purpose

Prove that a database backup can be restored into a clean database with the same
schema and the same row counts. A backup that is never restored is not a backup.

## Procedure (local / staging)

Use the PostgreSQL 16 tools (`pg_dump`, `createdb`, `pg_restore`, `dropdb`).
Never restore into the live database. Always restore into a new empty database.

```bash
# 1. Take a custom-format backup
pg_dump -U postgres -h 127.0.0.1 -d ethioestate -Fc -f ee-backup.dump

# 2. Restore into a fresh database (fail on first error)
createdb -U postgres -h 127.0.0.1 ee_restore_drill
pg_restore -U postgres -h 127.0.0.1 -d ee_restore_drill --no-owner --exit-on-error ee-backup.dump

# 3. Compare table count and key row counts against the source
psql -U postgres -h 127.0.0.1 -d ethioestate -tAc \
  "select count(*) from information_schema.tables where table_schema='public'"
psql -U postgres -h 127.0.0.1 -d ee_restore_drill -tAc \
  "select count(*) from information_schema.tables where table_schema='public'"

# 4. Remove the drill database and the dump file
dropdb -U postgres -h 127.0.0.1 ee_restore_drill
rm ee-backup.dump
```

## Result — 29 December 2026

| Check | Source (`ethioestate`) | Restored (`ee_restore_drill`) |
| --- | --- | --- |
| Dump size | 87,789 bytes (custom format) | — |
| Restore exit | — | 0, `--exit-on-error` |
| Public tables | 47 | 47 |
| users / properties / projects / contracts | 5 / 22 / 3 / 0 | 5 / 22 / 3 / 0 |

The restored database matched the source. The temporary database and dump file
were deleted after the check.

## Production (Neon) restore notes

- Neon keeps point-in-time restore (PITR) history. Restore a branch from the Neon
  console or API to a new branch, then point a staging deployment at that branch
  with its own `DATABASE_URL`.
- Run `pnpm db:migrate` on the restored branch if it was taken before the latest
  migration; the script is idempotent.
- Check `/api/health` returns `200` with `database.ok: true` on the restored branch.
- Keep at least one restore-branch test per quarter and record the date and result
  in this file.
- Secrets (`PAYMENT_CREDENTIALS_ENCRYPTION_KEY`, provider keys) are environment
  variables, not database rows. A restore of the database does not restore them;
  keep them in the deployment secret store with its own backup.

## Limitations

- This drill covers the local PostgreSQL 16 database. The Neon production branch
  restore was not run because no Neon console access is available in this session.
- Media files in object storage (S3-compatible bucket) are not part of the database
  dump. Use bucket versioning or a separate object-storage backup.
