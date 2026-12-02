plugins {
    id("com.android.application")
}

android {
    namespace = "ua.chnu.currency"
    compileSdk = 37

    defaultConfig {
        applicationId = "ua.chnu.currency"
        minSdk = 24
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
