# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2026-12-23

Microsoft Teams running through firefoxpwa, packaged as a single AppImage with a tray menu. This release replaces the earlier 0.x versions.

### App
- Tauri tray launcher with no window, bundling firefoxpwa, its connector and a pre-patched Firefox runtime in one AppImage.
- Tray menu: running version, Show Teams, Accounts, Launch on login, Start minimized (tray only), Open logs, Reset all accounts, Quit.
- Single-window multi-account support: switch, add and remove accounts. The default account is protected.
- Account names follow the signed-in email address automatically and return to "Default" after a reset.
- Unread badge: the tray icon and tooltip follow the `(N)` count in the Teams window title.
- Teams desktop notifications are allowed without a permission prompt.
- A desktop notification shows when a download starts, finishes or fails; clicking it opens the folder.
- Links that leave Teams, including Ctrl+clicked links in a conversation, open in the default browser.
- Dock icon and pinning through a per-account `.desktop` entry.
- Clean window: no address bar or Firefox menus, window buttons on the right, and the telemetry and "Open previous tabs?" bars hidden.
- Screen-share previews.
- Cookie partitioning and tracking protection relaxed to address the embedded calendar sign-in errors. Not yet confirmed as fixed.
- Every log line starts with the date and time.

### Installation
- `install.sh`: one-line installer that installs the prerequisites, downloads the latest AppImage, verifies its checksum and starts the app.
- AppStream metadata under a reverse-DNS application id.

### Development
- Unit tests for the tray logic (`cargo test`) and the profile script regexes (`node --test`), run on every pull request.
- Release pipeline: pushing a `v*` tag builds the AppImage, attaches it with its checksum and publishes the release with the notes from this file.
- `DEVELOPMENT.md` for building, testing and releasing.

### Known limits
- On Wayland the tray can't raise an existing window; use the dash icon.
- Switching accounts closes the previous account's process, so it gets no notifications.
- The unread badge reports only the active account.
- The tray icon needs the AppIndicator extension on GNOME.

[1.0.0]: https://github.com/community-artifacts/linux-teams/releases/tag/v1.0.0
