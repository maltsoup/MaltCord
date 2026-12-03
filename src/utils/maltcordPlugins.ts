/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export const MaltCordExclusivePlugins = new Set([
    "StaffVoiceAlert",
    "StreamingStatus",
    "VoiceAlts"
]);

export function isMaltCordExclusivePlugin(name: string) {
    return MaltCordExclusivePlugins.has(name);
}
