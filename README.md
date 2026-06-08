# LPU WiFi Auto Login

Small Chrome/Brave extension that automatically fills and submits the LPU WiFi captive-portal login form.

## What it does
- Injects `content.js` on `http(s)://10.10.0.1/*` to fill `input[name="username"]` and `input[name="password"]`, click the terms checkbox and the `#loginbtn` to log in.
- Provides a popup (`popup.html`) to save `username`, `password`, and enable/disable auto-login using `chrome.storage.local`.

## Installation (developer mode)
1. Open your browser extensions page (Brave: `brave://extensions`, Chrome: `chrome://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this project folder.
4. Reload the extension after changes.

## Usage
1. Click the extension toolbar icon to open the popup.
2. Enter your `Username` and `Password` and toggle `Auto Login` to enable.
3. Click **Save Settings**.
4. Visit the captive portal at `http://10.10.0.1/` — the extension will attempt to log you in automatically.

## Brave popup issue / Fixes
Brave and some browsers can block external resources or delay loading which may prevent the popup UI from rendering. To address this:

- Removed the external Font Awesome CDN from `popup.html` and replaced icons with inline SVGs so the popup is self-contained.
- Updated `popup.js` to initialize on `DOMContentLoaded` and added defensive null checks and try/catch logging to avoid runtime failures that stop the popup from showing.

If the popup still does not open in Brave:

1. Reload the extension on `brave://extensions`.
2. Inspect the popup DevTools: open the extension Details and click the `Inspect views: popup` link to view console errors.

## Security notes
- Credentials are stored in `chrome.storage.local` (unencrypted). This is local to the profile but not encrypted — consider encrypting or prompting for credentials each session for stronger security.

## Files
- `manifest.json` — extension manifest and permissions.
- `content.js` — content script that performs auto-login.
- `popup.html`, `popup.js`, `style.css` — popup UI and logic.

## Troubleshooting
- If login isn't working, open the captive portal page and check the page's form field names — the content script expects `input[name="username"]`, `input[name="password"]` and a button with id `loginbtn`.
- To debug content script logs, open DevTools on the captive portal page (right-click → Inspect) and check Console.

---
If you'd like, I can add an encrypted storage option, or instrument the popup to send errors back to a debug log for easier troubleshooting.
