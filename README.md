# LIFELOG — account-based cloud sync v2

This build connects LIFELOG to the shared Supabase account also used by Working Life.

## Important account behavior
- Before sign-in, records are local guest records on this device.
- On first sign-in or account switch, the guest/previous-account LIFELOG data key is cleared locally. It is not migrated or uploaded.
- LIFELOG then downloads only the signed-in user's cloud records.
- Records, categories, reminders, report inputs, preferences, and other data stored in `lifelog_v1_data` synchronize after account data has loaded.
- Money transactions continue to use `public.shared_money_transactions`; guest transactions are not uploaded during the sign-in transition.
- Photo/video files in IndexedDB and the optional privacy PIN remain device-local in this build. They do not transfer to another device yet.

## Upload
1. Extract this ZIP.
2. Upload all extracted files to the root of your existing LIFELOG GitHub Pages repository.
3. Replace existing non-assets files and keep the current `assets` folder.
4. Open LIFELOG online and sign in with the same account used in Working Life.

## Notes
- The app uses the public publishable Supabase key and user-scoped RLS policies. Never put a service-role key in browser code.
- First sign-in on a device reloads once after guest data is cleared, then restores cloud records.
- Test a new daily record on one device and confirm it appears on another device before relying on the sync.
