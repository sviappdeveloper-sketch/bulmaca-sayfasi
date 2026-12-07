import UIKit
import WebKit
import FirebaseCrashlytics
import AuthenticationServices

// =====================================================================
// Bulmaca Sayfası iOS kabuğu
// Oyun (public/ klasörü) uygulamanın içinden "bulmaca://app/" adresiyle açılır, internetsiz çalışır.
// Web kodu window.BMiOS görünce Android'e özel Google / Play Games bölümünü gizler.
// Köprü: titreşim ("vibrate"), paylaşım ("share") ve Apple ile giriş ("appleSignIn" -> window.__bmApple).
// =====================================================================
final class GameViewController: UIViewController {
  static let background = UIColor(red: 0.086, green: 0.2, blue: 0.502, alpha: 1)
  static let scheme = "bulmaca"

  private var web: WKWebView!

  override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
  override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }

  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = Self.background

    let cfg = WKWebViewConfiguration()
    if let root = Bundle.main.url(forResource: "public", withExtension: nil) {
      cfg.setURLSchemeHandler(BundleSchemeHandler(root: root), forURLScheme: Self.scheme)
    }
    cfg.allowsInlineMediaPlayback = true
    cfg.mediaTypesRequiringUserActionForPlayback = []
    cfg.userContentController.add(WeakMessageHandler(self), name: "bm")
    cfg.userContentController.addUserScript(WKUserScript(source: Self.bridgeJS, injectionTime: .atDocumentStart, forMainFrameOnly: true))

    web = WKWebView(frame: view.bounds, configuration: cfg)
    web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    web.isOpaque = false
    web.backgroundColor = Self.background
    web.scrollView.backgroundColor = Self.background
    web.scrollView.bounces = false
    web.scrollView.isScrollEnabled = false   // sayfa #app içinde kayar
    web.scrollView.contentInsetAdjustmentBehavior = .never
    web.allowsLinkPreview = false
    web.allowsBackForwardNavigationGestures = false
    web.navigationDelegate = self
    view.addSubview(web)
    web.load(URLRequest(url: URL(string: "\(Self.scheme)://app/index.html?kaynak=ios")!))
  }

  // Çentik ve alt çizgi için güvenli alan: CSS'teki --st / --sb değişkenlerine yazılır
  override func viewSafeAreaInsetsDidChange() {
    super.viewSafeAreaInsetsDidChange()
    pushInsets()
  }
  private func pushInsets() {
    let i = view.safeAreaInsets
    web?.evaluateJavaScript("document.documentElement.style.setProperty('--st','\(Int(i.top))px');document.documentElement.style.setProperty('--sb','\(Int(i.bottom))px');", completionHandler: nil)
  }

  private static let bridgeJS = """
  window.BMiOS = true;
  """

  fileprivate func handle(_ body: [String: Any]) {
    switch body["cmd"] as? String {
    case "vibrate":
      let ms = (body["ms"] as? Double) ?? 20
      let g = UIImpactFeedbackGenerator(style: ms > 60 ? .heavy : .light)
      g.impactOccurred()
    case "share":
      let text = (body["text"] as? String) ?? "Bulmaca Sayfası"
      let vc = UIActivityViewController(activityItems: [text], applicationActivities: nil)
      vc.popoverPresentationController?.sourceView = view
      present(vc, animated: true)
    case "appleSignIn":
      let req = ASAuthorizationAppleIDProvider().createRequest()
      req.requestedScopes = [.fullName, .email]
      let c = ASAuthorizationController(authorizationRequests: [req])
      c.delegate = self
      c.presentationContextProvider = self
      c.performRequests()
    case "logErr":
      let m = (body["msg"] as? String) ?? "?"
      Crashlytics.crashlytics().record(error: NSError(domain: "JS", code: 1, userInfo: [NSLocalizedDescriptionKey: "JS: " + m]))
    default:
      break
    }
  }

  fileprivate func sendApple(ok: Bool, value: String) {
    let data = try? JSONSerialization.data(withJSONObject: [value], options: [])
    let arg = data.flatMap { String(data: $0, encoding: .utf8) } ?? "[\"\"]"
    web?.evaluateJavaScript("window.__bmApple&&window.__bmApple(\(ok ? "true" : "false"),\(arg)[0])", completionHandler: nil)
  }
}

extension GameViewController: ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
  func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
    view.window ?? ASPresentationAnchor()
  }
  func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
    guard let cred = authorization.credential as? ASAuthorizationAppleIDCredential else { sendApple(ok: false, value: "hata"); return }
    let name = [cred.fullName?.givenName, cred.fullName?.familyName].compactMap { $0 }.joined(separator: " ")
    let info: [String: String] = ["user": cred.user, "name": name, "email": cred.email ?? ""]
    let json = (try? JSONSerialization.data(withJSONObject: info, options: [])).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
    sendApple(ok: true, value: json)
  }
  func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
    let canceled = (error as? ASAuthorizationError)?.code == .canceled
    sendApple(ok: false, value: canceled ? "cancel" : "hata")
  }
}

extension GameViewController: WKNavigationDelegate {
  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { pushInsets() }
  func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
               decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
    guard let url = action.request.url else { decisionHandler(.allow); return }
    if url.scheme == Self.scheme || url.scheme == "about" || url.scheme == "blob" || url.scheme == "data" {
      decisionHandler(.allow); return
    }
    // dış bağlantılar (gizlilik, destek) Safari'de açılır
    UIApplication.shared.open(url)
    decisionHandler(.cancel)
  }
  // WebView süreci kapanırsa (bellek) yeniden yükle
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
}

// WKUserContentController denetleyiciyi güçlü tutar; döngüyü kırmak için zayıf aracı
private final class WeakMessageHandler: NSObject, WKScriptMessageHandler {
  weak var target: GameViewController?
  init(_ t: GameViewController) { target = t }
  func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
    if let body = message.body as? [String: Any] { target?.handle(body) }
  }
}

// Uygulama içindeki public/ klasörünü "bulmaca://app/..." adresinden sunar
private final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
  let root: URL
  init(root: URL) { self.root = root.standardizedFileURL }

  func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
    guard let url = task.request.url else { task.didFailWithError(URLError(.badURL)); return }
    var path = url.path
    if path.isEmpty || path == "/" { path = "/index.html" }
    let file = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
    guard file.path.hasPrefix(root.path), let data = try? Data(contentsOf: file) else {
      let r = HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": "text/plain"])!
      task.didReceive(r); task.didReceive(Data()); task.didFinish(); return
    }
    let headers = ["Content-Type": Self.mime(file.pathExtension), "Content-Length": String(data.count),
                   "Cache-Control": "no-cache", "Access-Control-Allow-Origin": "*"]
    let r = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!
    task.didReceive(r); task.didReceive(data); task.didFinish()
  }
  func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}

  static func mime(_ ext: String) -> String {
    switch ext.lowercased() {
    case "html", "htm": return "text/html; charset=utf-8"
    case "js", "mjs": return "text/javascript; charset=utf-8"
    case "css": return "text/css; charset=utf-8"
    case "json", "webmanifest": return "application/json"
    case "png": return "image/png"
    case "jpg", "jpeg": return "image/jpeg"
    case "webp": return "image/webp"
    case "svg": return "image/svg+xml"
    case "txt": return "text/plain; charset=utf-8"
    default: return "application/octet-stream"
    }
  }
}
