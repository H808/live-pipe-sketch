# Pipe Sketch for iPhone and iPad

Stage 1 is ready for the first macOS build. No IPA has been built or tested here. All changes are in the working tree on `ios-app`. The root `index.html` is unchanged.

## Start the first cloud build

1. Review `.github/workflows/ios-unsigned.yml`, `app/src/native.js`, the scripts and the v2 changes. Check that GitHub Actions is enabled for the repository.
2. From the repository root, the reviewer can run these commands after review. The first command should print `ios-app`. Stop if it shows another branch.

   ```powershell
   git branch --show-current
   git add -- .gitignore .github/workflows/ios-unsigned.yml app/package.json app/package-lock.json app/capacitor.config.json app/src/native.js app/scripts/build-www.mjs app/scripts/patch-ios.sh app/test/shell.test.mjs app/HANDOFF.md v2/src/a3.js v2/src/a4.js v2/index.html
   git diff --cached --stat
   git commit -m "Build an unsigned Pipe Sketch iOS app with listen-only L7 support"
   git push origin ios-app
   ```

3. In GitHub, open **Actions → Build unsigned iOS app** and select the run for that push. Check the Xcode version, Swift package list and bundle listing. The final step should upload **PipeSketch-unsigned**. Download the artifact and extract the outer ZIP to get `PipeSketch-unsigned.ipa`. The IPA itself should contain `Payload/App.app`.
4. To repeat a run, open it and choose **Re-run jobs → Re-run all jobs**. For a new manual run, choose **Run workflow**, select **ios-app**, then **Run workflow**. [GitHub only enables manual dispatch when the workflow exists on the default branch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow). If the button is missing, use the branch push or re-run the existing job. Leave `main` alone.

The workflow needs no signing account, certificate, provisioning profile or repository secrets. It builds Release for a physical device with signing disabled. The reviewer handles the commit and push. Signing and installation are outside this stage.

## What ships

- **Offline page.** The runner rebuilds v2, checks that the tracked HTML is current, then runs `npm run build` in `app/`. The Node script copies the page, icons and manifest, and loads one bundled classic script before the app. It uses Node to resolve esbuild imports because this Windows sandbox blocks directory scans above the checkout. Only the packaged page loads `window.LpsNative`. The old hostname test also matched `capacitor://localhost`. Registration now requires a web origin and no native adapter. No new app network calls or remote storage were added.
- **L7.** The native picker requires both the `L7` prefix and advertised service `0000fff0-0000-1000-8000-00805f9b34fb`. BleClient listens only on `0000fff1-0000-1000-8000-00805f9b34fb`. No laser writes, commands or background mode. The existing parser, raw log, status, shot handling and reconnect delay are shared. A drop reuses the selected device and clears partial text. Disconnect invalidates late events. The laser panel in `a3.js` hides the browser-only unfiltered picker in the app. Bluefy retains both picker modes and its optional service.
- **Exports.** Filesystem stages the requested files in a distinct app cache directory. Share presents their local file URLs, including multiple files for a photo check. Cleanup runs after completion, cancellation or failure. Only the user chooses a destination. The patch adds the [Filesystem privacy declaration](https://capacitorjs.com/docs/apis/filesystem#apple-privacy-manifest-requirements) for app-container file timestamps, reason `C617.1`. Web Share and downloads remain available in the browser.
- **Print and PDF.** [WebKit delegates printing to the host](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/UIProcess/Cocoa/UIDelegate.mm). Capacitor 9.2.0's iOS delegate has no print handler, so the app cannot rely on `window.print()`. **Print a picture** opens the PNG share sheet, where Print may be available. This gives raster output. Browser print is unchanged. For direct sheet printing and PDF preview later, add one local Swift method that presents `UIPrintInteractionController` with the web view's `viewPrintFormatter()` after populating the existing print box. Verify print CSS and page size on an iPad.
- **Photos and compass.** The original camera and library file inputs remain. The patch adds camera, photo library, Bluetooth and motion usage texts. The installed `WebViewDelegationHandler.swift` grants the web view's motion and orientation request. The page still requests permission on a tap and offers manual north if no heading arrives. Sketches and photos use the app's local storage and IndexedDB, separate from Bluefy.
- **Project.** Generate with `npx cap add ios` and `npx cap sync ios` on each clean runner. The pinned Capacitor 9.2.0 template uses Swift Package Manager, iOS 16+, and both device families. Its local package link is awkward on Windows. Generating on macOS keeps that link and template files out of version control. The patch sets all four orientations for both families, display name Pipe Sketch, version 2.1.0 to match v2.1, and the Actions run number as build number (local default 1). Sharp renders the SVG into the template's single opaque universal 1024 px icon. Xcode supplies the device sizes.
- **Toolchain.** The local references and live [Capacitor setup](https://capacitorjs.com/docs/getting-started/environment-setup), [v9 upgrade notes](https://capacitorjs.com/docs/updating/9-0), [installation guide](https://capacitorjs.com/docs/getting-started) and [BLE README](https://github.com/capacitor-community/bluetooth-le) informed the pins. Use Node 24 and GitHub's [xcode-27 macOS runner](https://github.com/actions/runner-images/blob/main/images/macos/xcode-27-arm64-Readme.md). The regular macOS 26 image listed Xcode 26. The lockfile includes Apple Silicon builds of esbuild and Sharp. Only the pinned esbuild install script is approved.

## Windows checks

| Check | Result |
| --- | --- |
| Node 24.18.0, npm 11.16.0, `npm.cmd install` in `app/` | Lockfile generated. This shell initially omitted development tools. A clean `npm.cmd ci --include=dev` installed all dependencies, including the CLI. |
| Git Bash `bash v2/build.sh` from the root | Passed with `syntax ok`. Verified the LF source assembly matches the generated page. |
| `npm.cmd run build` and `node --check www/native.js` in `app/` | Passed after switching to Node resolution for the restricted directory scan. The adapter precedes the original inline script. |
| `npm.cmd test` after the clean build | All seven passed. The real bundle and BleClient ran against a simulated iOS bridge. Tests cover picker filters, split MS and SP lines, live status, reconnect, stale events, stop, cancellation, setup loss, browser DataView offsets, five file types, PNG print fallback, cleanup and service worker gating. Drawing output and native UI are stubbed. |
| `npx.cmd cap add ios` | First stopped at the sandbox's blocked OS shell lookup. A temporary test stub supplied the shell. The CLI then generated the project, copied the web files and registered all three plugins. Its automatic sync stopped at Windows symlink creation with `EPERM`. |
| `npx.cmd cap sync ios` | A local test substituted a directory copy for that link. Sync produced the expected Bluetooth, Filesystem and Share products in `Package.swift`. This checks generation only. No stub or substitute is used by the workflow. |
| `bash scripts/patch-ios.sh` in `app/` | Passed twice on the generated project with build numbers 42 and 43. Reparsed the project and plists, checked display name, bundle ID, versions, permissions, orientations and one privacy resource. Sharp reported 1024 × 1024 RGB without alpha. Compared copied HTML and script hashes during generation. |
| Workflow and repository | Parsed the YAML and checked each run block and the patch with Bash syntax checks. Verified the runner listing and v7 action manifests. `git diff --check` passed. Inspected BLE calls for listen-only behavior and confirmed the root page is unchanged. |

Windows policy blocked recursive deletion. The generated test project was moved to ignored `.codex-run/ios-inspection/` inside this checkout. There is no `app/ios/` in the deliverable. The temporary CLI stub was removed. Generated `www/`, dependencies and build output are ignored.

## Still to verify

1. **Runner** — Can SwiftPM resolve the real link and Filesystem dependency, compile all three plugins, process the assets and package the unsigned device app? Xcode, Apple plist tools, IPA creation and artifact upload could not run here.
2. **Real L7** — Does it advertise fff0 while discoverable? The web picker only requests access to this service after selection. If the native list is empty, check that other laser apps are closed and confirm the advertisement before changing filters. With Bluetooth enabled, check that a bare MS logs without a shot, an SP result gives one length, and power loss, reconnect and Disconnect work. The simulator cannot test BLE.
3. **iPad and iPhone** — Test a cold start offline, sketch and photo persistence after relaunch, rotation, file input permissions, compass heading and manual north. Check real PNG rendering, all five file types in Save to Files, JSON reimport with photos, multi-file sharing, cancellation and Print availability. Large photo exports may need a memory check on older devices. No device or browser UI was run here.
4. **Later Pencil work** — Keep Swift sources under a tracked folder such as `app/swift/`. Extend the patch to add them to the App target and have the generated `CapacitorView.swift` instantiate a `CAPBridgeViewController` subclass. In `capacitorDidLoad()`, register a local `CAPBridgedPlugin` with `bridge?.registerPluginInstance(...)`. Attach `UIPencilInteraction` to the view and expose squeeze and double-tap events through the existing adapter. No Pencil gesture code is included in stage 1.
