# MaltCord

A fork of [Testcord](https://testcord.dev), which is a fork of [Equicord](https://github.com/Equicord/Equicord), which is a fork of [Vencord](https://github.com/Vendicated/Vencord).

MaltCord keeps TestCord's plugin set and adds its own changes on top. It is built from source and injected into the Discord desktop client.

## What's different

- Based on TestCord 2.3.2
- Same plugin set as upstream TestCord
- Independent branding and update path

## Building from source

Requires [Git](https://git-scm.com/) and [Node.js LTS](https://nodejs.org/).

Install `pnpm`:

```sh
npm i -g pnpm
```

Clone and install:

```sh
git clone https://github.com/maltsoup/MaltCord MaltCord
cd MaltCord
pnpm install --frozen-lockfile
```

Build:

```sh
pnpm build
```

Inject into Discord:

```sh
pnpm inject
```

Build for the browser:

```sh
pnpm buildWeb
```

The generated extension ZIP lands in `dist`.

## Download

Every push to `main` publishes a rolling [latest release](https://github.com/maltsoup/MaltCord/releases/latest).

**Browser extension**

1. Download `extension-chrome.zip` (Chromium) or `extension-firefox.zip` (Firefox).
2. Unzip it.
3. Chromium: open `chrome://extensions`, enable Developer mode, choose Load unpacked, and select the unzipped folder.
4. Firefox: open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on, and select `manifest.json`.

**Userscript**

Install `MaltCord.user.js` with a userscript manager such as Violentmonkey or Tampermonkey.

**Desktop installer**

Every release includes installers that download `desktop.asar` and patch Discord for you.

- **Windows:** download `MaltCordInstaller-windows-amd64.exe` and run it. On ARM64, use `MaltCordInstaller-windows-arm64-cli.exe`.
- **Linux:** download `MaltCordInstaller-linux-amd64` (GUI) or `MaltCordInstaller-linux-amd64-cli`, then `chmod +x` and run it.
- **macOS:** download `MaltCordInstaller-macos-arm64-cli` (Apple Silicon) or `MaltCordInstaller-macos-amd64-cli` (Intel), then `chmod +x` and run it.

Or use the one-line scripts:

```sh
# Linux and macOS
curl -fsSL https://raw.githubusercontent.com/maltsoup/MaltCord/main/install.sh | sh
```

```powershell
# Windows (PowerShell)
irm https://raw.githubusercontent.com/maltsoup/MaltCord/main/install.ps1 | iex
```

The release also ships the raw build output (`desktop.asar`, `patcher.js`, `renderer.js`) and the Equibop artifacts.

## Credits

- [x2b](https://codeberg.org/x2b1) and the TestCord team for [TestCord](https://codeberg.org/Testcord/TestCord)
- [Thororen](https://github.com/thororen1234) for [Equicord](https://github.com/Equicord/Equicord)
- [Vendicated](https://github.com/Vendicated) for [Vencord](https://github.com/Vendicated/Vencord)
- All plugin authors whose work is bundled here

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).

## Disclaimer

Discord is a trademark of Discord Inc., and is mentioned only descriptively. MaltCord is not affiliated with Discord, TestCord, Equicord, or Vencord.

Using any Discord custom client violates Discord's Terms of Service. Use at your own risk.
