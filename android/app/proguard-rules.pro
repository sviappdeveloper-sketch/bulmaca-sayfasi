# WebView köprüsü: JavaScript'ten çağrılan metotlar küçültmede silinmesin
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keep class com.sviapp.bulmacasayfasi.MainActivity$Bridge { *; }
-keepattributes JavascriptInterface
# Credential Manager / Google ile giriş
-keep class androidx.credentials.** { *; }
-keep class com.google.android.libraries.identity.googleid.** { *; }
-dontwarn com.google.android.libraries.identity.googleid.**

# Crashlytics: satır numaraları
-keepattributes SourceFile,LineNumberTable
-keep public class * extends java.lang.Exception
