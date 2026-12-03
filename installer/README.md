# MaltCord Installer

Installs [MaltCord](https://github.com/maltsoup/MaltCord) into the Discord desktop client.

The installer downloads `desktop.asar` from the latest MaltCord release, stores it under the MaltCord config directory, and patches Discord's `app.asar` to load it.

## Downloads

Every MaltCord release ships these binaries:

| Platform | GUI | CLI |
| --- | --- | --- |
| Windows x64 | `MaltCordInstaller-windows-amd64.exe` | `MaltCordInstaller-windows-amd64-cli.exe` |
| Windows ARM64 | - | `MaltCordInstaller-windows-arm64-cli.exe` |
| Linux x64 | `MaltCordInstaller-linux-amd64` | `MaltCordInstaller-linux-amd64-cli` |
| Linux ARM64 | - | `MaltCordInstaller-linux-arm64-cli` |
| macOS Intel | - | `MaltCordInstaller-macos-amd64-cli` |
| macOS Apple Silicon | - | `MaltCordInstaller-macos-arm64-cli` |

Linux and macOS binaries need `chmod +x` after downloading.

## Usage

Run the installer with no arguments for an interactive menu, or use the CLI flags:

```sh
MaltCordInstaller-linux-amd64-cli --install
MaltCordInstaller-linux-amd64-cli --repair
MaltCordInstaller-linux-amd64-cli --uninstall
```

## Building

Requires Go 1.26 or newer. GUI builds also need a C toolchain and the platform graphics libraries.

```sh
# CLI, no CGO required
CGO_ENABLED=0 go build -tags cli -o MaltCordInstaller .

# Linux GUI (X11)
CGO_ENABLED=1 go build -tags static -o MaltCordInstaller .
```

The release workflow builds all of these automatically.

## Credits

Based on [Equilotl](https://github.com/Equicord/Equilotl), the Equicord installer, which in turn is based on the Vencord installer. Licensed under GPL-3.0.
