// Compiles the Ultimate Tic-Tac-Toe engine and computer player (Java, from the game's repository)
// together with the bridge in src/main/java into one JavaScript module, with TeaVM.
// Run it through scripts/build-engine.mjs (npm run engine): the script checks out the game's
// repository at the commit the project page names and passes its sources as -PgameSources.
import org.teavm.gradle.api.JSModuleType

plugins {
    java
    id("org.teavm") version "0.17.0"
}

repositories {
    mavenCentral()
}

val gameSources = providers.gradleProperty("gameSources").orNull
    ?: throw GradleException("Run scripts/build-engine.mjs, which passes -PgameSources")

sourceSets {
    main {
        java {
            srcDir(gameSources)
            // The rules and the computer player only: the Swing interface cannot run in a browser.
            include("site/**", "uttt/engine/**", "uttt/ai/**")
        }
    }
}

dependencies {
    implementation(teavm.libs.jso)
}

tasks.withType<JavaCompile>().configureEach {
    options.release = 17
    options.encoding = "UTF-8"
}

teavm {
    js {
        mainClass = "site.WebEngine"
        moduleType = JSModuleType.ES2015
        targetFileName = "uttt.js"
        obfuscated = true
    }
}
