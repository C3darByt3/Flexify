const { withSettingsGradle } = require("expo/config-plugins");

const MARKER = "// [flexify] Shorten CMake staging & autolinking paths on Windows to avoid 260-char MAX_PATH Ninja failures";

const SETTINGS_SNIPPET = `
${MARKER}
if (System.getProperty("os.name").toLowerCase().contains("windows")) {
  gradle.lifecycle.beforeProject { proj ->
    def shortKey = Integer.toHexString(proj.path.hashCode()).take(4)
    def configureShortCmake = {
      def androidExt = proj.extensions.findByName("android")
      if (androidExt != null) {
        androidExt.externalNativeBuild.cmake.buildStagingDirectory =
          new File(System.getProperty("user.home"), ".c/" + shortKey)
      }
    }
    proj.plugins.withId("com.android.library") { configureShortCmake() }
    proj.plugins.withId("com.android.application") {
      configureShortCmake()
      proj.tasks.configureEach { t ->
        if (t.name == "generateAutolinkingNewArchitectureFiles") {
          t.doLast {
            def cmakeFile = new File(proj.layout.buildDirectory.get().asFile, "generated/autolinking/src/main/jni/Android-autolinking.cmake")
            if (cmakeFile.exists()) {
              def txt = cmakeFile.text
              def longRoot = proj.rootDir.parentFile.absolutePath.replace("\\\\", "/")
              def shortRoot = new File("C:/flx").exists() ? "C:/flx" : longRoot
              txt = txt.replace(longRoot, shortRoot).replace("_autolinked_build", "_ab")
              cmakeFile.text = txt
            }
          }
        }
      }
    }
  }
}
`;

module.exports = function withWindowsShortCmakePath(config) {
  return withSettingsGradle(config, (modConfig) => {
    if (!modConfig.modResults.contents.includes(MARKER)) {
      modConfig.modResults.contents = `${modConfig.modResults.contents.trimEnd()}\n${SETTINGS_SNIPPET}`;
    }
    return modConfig;
  });
};
