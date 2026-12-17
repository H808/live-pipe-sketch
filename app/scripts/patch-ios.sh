#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Run after cap sync. Use the same project format and plist tools as the CLI.
node --input-type=module <<'NODE'
import { readFileSync, writeFileSync } from 'node:fs';
import plist from 'plist';
import xcode from 'xcode';
import sharp from 'sharp';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { version } = json('package.json');
const { appName, appId } = json('capacitor.config.json');
const build = process.env.GITHUB_RUN_NUMBER || '1';
const root = 'ios/App/App/';
const info = plist.parse(readFileSync(root + 'Info.plist', 'utf8'));
const orientations = ['Portrait', 'PortraitUpsideDown', 'LandscapeLeft', 'LandscapeRight']
  .map(side => 'UIInterfaceOrientation' + side);
Object.assign(info, {
  CFBundleDisplayName: appName,
  NSBluetoothAlwaysUsageDescription: 'Receive lengths from your L7 laser.',
  NSCameraUsageDescription: 'Take photos to keep with your pipe sketch.',
  NSPhotoLibraryUsageDescription: 'Pick photos to keep with your pipe sketch.',
  NSMotionUsageDescription: 'Use the compass to set north on your sketch.',
  UISupportedInterfaceOrientations: orientations,
  'UISupportedInterfaceOrientations~ipad': orientations,
});
writeFileSync(root + 'Info.plist', plist.build(info));

// Filesystem uses file timestamps in the app's own container.
const privacy = 'PrivacyInfo.xcprivacy';
writeFileSync(root + privacy, plist.build({
  NSPrivacyTracking: false,
  NSPrivacyTrackingDomains: [],
  NSPrivacyCollectedDataTypes: [],
  NSPrivacyAccessedAPITypes: [{
    NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
    NSPrivacyAccessedAPITypeReasons: ['C617.1'],
  }],
}));
const path = 'ios/App/App.xcodeproj/project.pbxproj';
const project = xcode.project(path).parseSync();
const group = project.findPBXGroupKey({ path: 'App' });
if (!group || !project.findTargetKey('App')) throw new Error('Unexpected Capacitor project layout');
if (!project.hasFile(privacy)) {
  project.addResourceFile(privacy, { lastKnownFileType: 'text.xml' }, group);
}
project.updateBuildProperty('MARKETING_VERSION', version, null, 'App');
project.updateBuildProperty('CURRENT_PROJECT_VERSION', build, null, 'App');
const result = project.writeSync({ omitEmptyValues: true });
for (const expected of ['PRODUCT_BUNDLE_IDENTIFIER = ' + appId + ';', 'MARKETING_VERSION = ' + version + ';',
  'CURRENT_PROJECT_VERSION = ' + build + ';', 'PrivacyInfo.xcprivacy in Resources', 'CapApp-SPM in Frameworks']) {
  if (!result.includes(expected)) throw new Error('Missing project setting: ' + expected);
}
writeFileSync(path, result);

// Xcode generates every device size from the template's universal iOS icon.
const icons = root + 'Assets.xcassets/AppIcon.appiconset/';
const { images } = json(icons + 'Contents.json');
const [icon] = images;
if (images.length !== 1 || icon.idiom !== 'universal' || icon.size !== '1024x1024' || !icon.filename) {
  throw new Error('Unexpected AppIcon catalog');
}
await sharp('../v2/icon.svg', { density: 576 }).resize(1024, 1024).removeAlpha().png().toFile(icons + icon.filename);
console.log(appName, appId, version, 'build', build, 'with universal iOS icon');
NODE
