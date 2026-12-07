import UIKit
import FirebaseCore

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  func application(_ application: UIApplication,
                   didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    FirebaseApp.configure()  // Crashlytics: çökme raporları Firebase'e gider
    let w = UIWindow(frame: UIScreen.main.bounds)
    w.backgroundColor = GameViewController.background
    w.rootViewController = GameViewController()
    w.makeKeyAndVisible()
    window = w
    return true
  }
}
