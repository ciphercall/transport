# App version and build

`version.json` is the source of truth for the application version, build number,
and build time. Production builds auto-bump it through the `prebuild` lifecycle.

- `npm run build`: bump the version/build and create the Vite production bundle.
- `npm run bump-version`: bump metadata without building Vite.
- `npm run dev`: start development without bumping metadata.

The bump level is selected from Git changes since the last commit that touched
`version.json`: major for 40+ files (or major-signal paths with 20+ files),
medium for 12+ files or medium-signal paths, and minor otherwise. Every bump
increments `build` and refreshes `builtAt`, regardless of the selected level.

Vite injects `VITE_APP_VERSION`, `VITE_APP_BUILD`, and `VITE_APP_BUILT_AT` into
the bundle. The application footer displays them as:

```text
1.0.1 / build 1 / 20260802.1205
```

Keep `version.json` committed so its build counter remains shared across local,
CI, and Docker builds. Ensure Docker copies it before running `npm run build`.
The displayed version does not clear service-worker or CDN caches by itself.
