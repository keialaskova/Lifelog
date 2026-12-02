LifeLog final workflow update

- Daily Tasks now contains only the shared Available Tasks and Completed Today lists.
- Removed personal-task, manual status, and payment fields from the Daily Tasks form. Completion time is recorded automatically when a shared task is submitted.
- Added undo for synced completions; the deletion is reflected in Working Life.
- Added a per-account offline completion queue with Pending Sync feedback and automatic retry when the device reconnects.
- Payment fields are now shown only for categories where payment is enabled. Meals & Drinks and Travel retain payment support by default for existing users; custom categories remain opt-in. Existing records are preserved.
- Added category-level payment toggles in Settings.
- Updated About > Update History.

No database schema change is required. The existing shared_tasks and shared_task_completions tables and policies are used.
