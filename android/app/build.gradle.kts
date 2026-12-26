plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "org.laplaceta.junior"
    compileSdk = 36
    defaultConfig {
        applicationId = "org.laplaceta.junior"
        minSdk = 26
        targetSdk = 36
        versionCode = 261204
        versionName = "26.12.1"
    }
    // La música y los sonidos son los mismos archivos que usa la web
    sourceSets { getByName("main") { assets.srcDir("../../public/sounds") } }
    buildFeatures {
        compose = true
        buildConfig = true
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

// Los juegos de infantil salen de la web en cada compilación: no hay una copia en el repositorio
val carpetaInfantil = layout.buildDirectory.dir("generated/infantil")
val juegosInfantiles = tasks.register<Exec>("juegosInfantiles") {
    workingDir = rootDir.parentFile
    commandLine("node", "tools/infantil.mjs", carpetaInfantil.get().asFile.absolutePath)
    inputs.dir("../../public/js/infantil")
    inputs.dir("../../public/img/juegos")
    inputs.files("../../public/index.html", "../../public/js/juegos-ids.js", "../../tools/infantil.mjs", "../../tools/infantil-puente.js")
    outputs.dir(carpetaInfantil)
}
android.sourceSets.getByName("main").assets.srcDir(carpetaInfantil.get().asFile)
tasks.named("preBuild") { dependsOn(juegosInfantiles) }

// Todas AndroidX (Google, licencia Apache 2.0). Sin librerías de terceros, analítica ni publicidad.
dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.animation:animation")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.activity:activity-compose:1.9.3")
}
