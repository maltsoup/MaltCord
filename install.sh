#!/bin/sh
set -e

if [ "$(id -u)" -eq 0 ]; then
    echo "Run me as a normal user, not root."
    exit 1
fi

case "$(uname -s)" in
    Linux) os=linux ;;
    Darwin) os=macos ;;
    *)
        echo "Unsupported operating system: $(uname -s)"
        exit 1
        ;;
esac

case "$(uname -m)" in
    aarch64|arm64) arch=arm64 ;;
    *) arch=amd64 ;;
esac

binary="MaltCordInstaller-${os}-${arch}-cli"
url="https://github.com/maltsoup/MaltCord/releases/latest/download/${binary}"

outfile=$(mktemp "${TMPDIR:-/tmp}/maltcord-installer.XXXXXX")
trap 'rm -f "$outfile"' EXIT

echo "Downloading $binary..."
curl -sS "$url" --output "$outfile" --location --fail
chmod +x "$outfile"

if [ "$#" -eq 0 ]; then
    set -- --install --branch auto
fi

if [ "$os" = "macos" ]; then
    "$outfile" "$@"
elif command -v sudo >/dev/null; then
    sudo "$outfile" "$@"
elif command -v doas >/dev/null; then
    doas "$outfile" "$@"
elif command -v pkexec >/dev/null; then
    pkexec env "SUDO_USER=$(whoami)" "$outfile" "$@"
else
    echo "Neither sudo nor doas were found. Install one of them, or run $outfile manually."
    exit 1
fi
