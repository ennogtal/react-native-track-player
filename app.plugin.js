const {
  withProjectBuildGradle,
  withSettingsGradle,
} = require('@expo/config-plugins');

const JITPACK_URL = 'https://jitpack.io';
const JITPACK_MAVEN = `maven { url '${JITPACK_URL}' }`;

/**
 * `react-native-track-player` depends on `com.github.doublesymmetry:kotlinaudio`, which is published
 * on JitPack. This config plugin makes sure the JitPack Maven repository is available during the
 * Android build so `expo prebuild` produces a project that compiles without any manual setup.
 *
 * Depending on the template, repositories are declared either in the root `android/build.gradle`
 * (`allprojects { repositories { ... } }`) or in `android/settings.gradle`
 * (`dependencyResolutionManagement { repositories { ... } }`). We add JitPack to whichever block
 * exists, and never twice.
 */

function addRepositoryToBlock(contents, blockRegex, indent) {
  if (contents.includes(JITPACK_URL)) {
    return contents;
  }

  const match = contents.match(blockRegex);
  if (!match) {
    return contents;
  }

  return contents.replace(blockRegex, `${match[0]}\n${indent}${JITPACK_MAVEN}`);
}

const withJitpackProjectBuildGradle = (config) =>
  withProjectBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      return config;
    }

    // Matches: allprojects { ... repositories {
    config.modResults.contents = addRepositoryToBlock(
      config.modResults.contents,
      /allprojects\s*\{[\s\S]*?repositories\s*\{/,
      '        '
    );

    return config;
  });

const withJitpackSettingsGradle = (config) =>
  withSettingsGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      return config;
    }

    // Matches: dependencyResolutionManagement { ... repositories {
    config.modResults.contents = addRepositoryToBlock(
      config.modResults.contents,
      /dependencyResolutionManagement\s*\{[\s\S]*?repositories\s*\{/,
      '        '
    );

    return config;
  });

const withTrackPlayer = (config) => {
  config = withJitpackProjectBuildGradle(config);
  config = withJitpackSettingsGradle(config);
  return config;
};

module.exports = withTrackPlayer;
