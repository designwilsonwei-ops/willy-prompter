ObjC.import('Cocoa');
ObjC.import('WebKit');

let mainWindow, webView, appDelegate;

function setApplicationMenuName() {
  const menu = $.NSApplication.sharedApplication.mainMenu;
  if (menu && menu.numberOfItems > 0) {
    menu.itemAtIndex(0).title = 'Willy.P';
  }
}

ObjC.registerSubclass({
  name: 'WillyPrompterAppDelegate',
  methods: {
    'applicationDidFinishLaunching:': {
      types: ['void', ['id']],
      implementation: function () {
        setApplicationMenuName();
      }
    },
    'applicationShouldHandleReopen:hasVisibleWindows:': {
      types: ['bool', ['id', 'bool']],
      implementation: function (self, command, application, hasVisibleWindows) {
        if (mainWindow) {
          mainWindow.makeKeyAndOrderFront(null);
          application.activateIgnoringOtherApps(true);
        }
        return true;
      }
    }
  }
});
const PrompterAppDelegate = $.WillyPrompterAppDelegate;

function run(argv) {
  const app = $.NSApplication.sharedApplication;
  app.setActivationPolicy($.NSApplicationActivationPolicyRegular);
  const appearance = app.effectiveAppearance.bestMatchFromAppearancesWithNames([
    $.NSAppearanceNameAqua, $.NSAppearanceNameDarkAqua
  ]);
  if (ObjC.unwrap(appearance) === ObjC.unwrap($.NSAppearanceNameDarkAqua)) {
    const iconPath = $(argv[0]).stringByDeletingLastPathComponent.stringByAppendingPathComponent('AppIcon-Dark.png');
    const icon = $.NSImage.alloc.initWithContentsOfFile(iconPath);
    if (!icon.isNil()) app.applicationIconImage = icon;
  }
  appDelegate = PrompterAppDelegate.alloc.init;
  app.delegate = appDelegate;

  const mainMenu = $.NSMenu.alloc.initWithTitle('Main Menu');
  const appMenuItem = $.NSMenuItem.alloc.init;
  appMenuItem.title = 'Willy.P';
  mainMenu.addItem(appMenuItem);
  const appMenu = $.NSMenu.alloc.initWithTitle('Willy.P');
  appMenu.addItemWithTitleActionKeyEquivalent('Quit Willy.P', 'terminate:', 'q');
  appMenuItem.submenu = appMenu;

  const editMenuItem = $.NSMenuItem.alloc.init;
  mainMenu.addItem(editMenuItem);
  const editMenu = $.NSMenu.alloc.initWithTitle('Edit');
  editMenu.addItemWithTitleActionKeyEquivalent('Cut', 'cut:', 'x');
  editMenu.addItemWithTitleActionKeyEquivalent('Copy', 'copy:', 'c');
  editMenu.addItemWithTitleActionKeyEquivalent('Paste', 'paste:', 'v');
  editMenu.addItem($.NSMenuItem.separatorItem);
  editMenu.addItemWithTitleActionKeyEquivalent('Select All', 'selectAll:', 'a');
  editMenuItem.submenu = editMenu;
  app.mainMenu = mainMenu;
  setApplicationMenuName();

  const screen = $.NSScreen.mainScreen;
  const frame = screen.visibleFrame;
  const width = 760, height = 480;
  const x = frame.origin.x + (frame.size.width - width) / 2;
  const y = frame.origin.y + frame.size.height - height - 24;
  const style = $.NSWindowStyleMaskTitled | $.NSWindowStyleMaskClosable |
                $.NSWindowStyleMaskMiniaturizable | $.NSWindowStyleMaskResizable;

  mainWindow = $.NSWindow.alloc.initWithContentRectStyleMaskBackingDefer(
    $.NSMakeRect(x, y, width, height), style, $.NSBackingStoreBuffered, false
  );
  mainWindow.title = 'Willy.Prompter';
  mainWindow.releasedWhenClosed = false;
  mainWindow.level = $.NSFloatingWindowLevel;
  mainWindow.minSize = $.NSMakeSize(460, 280);

  const hasNativeGlass = !$.NSClassFromString('NSGlassEffectView').isNil();
  const config = $.WKWebViewConfiguration.alloc.init;
  if (hasNativeGlass) {
    const source = "document.documentElement.classList.add('native-glass')";
    const script = $.WKUserScript.alloc.initWithSourceInjectionTimeForMainFrameOnly(
      source, $.WKUserScriptInjectionTimeAtDocumentEnd, true
    );
    config.userContentController.addUserScript(script);
  }
  webView = $.WKWebView.alloc.initWithFrameConfiguration($.NSMakeRect(0, 0, width, height), config);
  webView.autoresizingMask = $.NSViewWidthSizable | $.NSViewHeightSizable;
  if (hasNativeGlass) {
    const surface = $.NSView.alloc.initWithFrame($.NSMakeRect(0, 0, width, height));
    surface.appearance = $.NSAppearance.appearanceNamed($.NSAppearanceNameDarkAqua);
    mainWindow.backgroundColor = $.NSColor.colorWithWhiteAlpha(0.055, 1);

    const glass = $.NSGlassEffectView.alloc.initWithFrame($.NSMakeRect(12, height - 58, width - 24, 52));
    glass.cornerRadius = 26;
    glass.autoresizingMask = $.NSViewWidthSizable | $.NSViewMinYMargin;
    surface.addSubview(glass);

    // Keep the original web controls and their event handlers above the system material.
    webView.setValueForKey($.NSNumber.numberWithBool(false), 'drawsBackground');
    surface.addSubview(webView);
    mainWindow.contentView = surface;
  } else {
    mainWindow.contentView = webView;
  }

  const fileURL = $.NSURL.fileURLWithPath($(argv[0]));
  const accessURL = fileURL.URLByDeletingLastPathComponent;
  webView.loadFileURLAllowingReadAccessToURL(fileURL, accessURL);

  mainWindow.makeKeyAndOrderFront(null);
  app.activateIgnoringOtherApps(true);
  app.run;
}
