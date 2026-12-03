/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Settings, SettingsStore } from "@api/Settings";
import { Logger } from "@utils/Logger";
import { IconUtils, UserStore } from "@webpack/common";

export const MALTCORD_SUPABASE_URL = "https://krxdvvbxbflznjvietzz.supabase.co";
export const MALTCORD_SUPABASE_KEY = "sb_publishable_qQYsFbhKejCzZLemr2ZAjw_-YkNDXTP";

const HEARTBEAT_INTERVAL = 15 * 60 * 1000;

const logger = new Logger("MaltCordPresence");

export interface MaltCordUser {
    id: string;
    username: string;
    display_name: string | null;
    avatar: string | null;
    online: boolean;
    first_seen: string;
    last_seen: string;
}

interface HeartbeatPayload {
    p_id: string;
    p_username: string;
    p_display_name: string | null;
    p_avatar: string;
}

async function callRpc<T>(fn: string, body: unknown, keepalive = false): Promise<T | null> {
    try {
        const res = await fetch(`${MALTCORD_SUPABASE_URL}/rest/v1/rpc/${fn}`, {
            method: "POST",
            headers: {
                apikey: MALTCORD_SUPABASE_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body),
            keepalive
        });

        if (!res.ok) {
            logger.warn(`RPC ${fn} failed with status ${res.status}`);
            return null;
        }

        return res.status === 204 ? null : await res.json() as T;
    } catch (e) {
        logger.error(`RPC ${fn} threw`, e);
        return null;
    }
}

function getHeartbeatPayload(): HeartbeatPayload | null {
    const user = UserStore.getCurrentUser();
    if (!user?.id) return null;

    const { globalName } = user as typeof user & { globalName?: string | null; };

    return {
        p_id: user.id,
        p_username: user.username ?? "Unknown",
        p_display_name: globalName ?? null,
        p_avatar: IconUtils.getUserAvatarURL(user, false, 64)
    };
}

export async function fetchMaltCordUsers(): Promise<MaltCordUser[]> {
    const users = await callRpc<MaltCordUser[]>("maltcord_list_users", {});
    if (users === null) throw new Error("The MaltCord user service did not respond.");
    return users;
}

function sendHeartbeat(online: boolean, attempts = 0) {
    const payload = getHeartbeatPayload();

    if (!payload) {
        if (attempts < 30) retryId = setTimeout(() => sendHeartbeat(online, attempts + 1), 2000);
        return;
    }

    callRpc("maltcord_heartbeat", { ...payload, p_online: online }, true);
}

let started = false;
let running = false;
let intervalId: ReturnType<typeof setInterval> | undefined;
let retryId: ReturnType<typeof setTimeout> | undefined;
let changeListener: (() => void) | undefined;
let unloadHandler: (() => void) | undefined;

export function isMaltCordPresenceEnabled(): boolean {
    return Settings.plugins.Settings.maltcordUsersEnabled !== false;
}

export function setMaltCordPresenceEnabled(enabled: boolean) {
    Settings.plugins.Settings.maltcordUsersEnabled = enabled;
}

function begin() {
    if (running) return;
    running = true;

    sendHeartbeat(true);
    intervalId = setInterval(() => sendHeartbeat(true), HEARTBEAT_INTERVAL);
}

function end() {
    if (!running) return;
    running = false;

    if (intervalId) {
        clearInterval(intervalId);
        intervalId = undefined;
    }

    sendHeartbeat(false);
}

function onUnload() {
    if (!running) return;

    const payload = getHeartbeatPayload();
    if (!payload) return;

    const body = JSON.stringify({ ...payload, p_online: false });

    try {
        navigator.sendBeacon(
            `${MALTCORD_SUPABASE_URL}/rest/v1/rpc/maltcord_heartbeat?apikey=${encodeURIComponent(MALTCORD_SUPABASE_KEY)}`,
            new Blob([body], { type: "application/json" })
        );
    } catch {
        logger.debug("Failed to send the MaltCord offline beacon");
    }
}

export function startMaltCordPresence() {
    if (started) return;
    started = true;

    changeListener = () => {
        if (isMaltCordPresenceEnabled()) begin();
        else end();
    };
    SettingsStore.addGlobalChangeListener(changeListener);

    unloadHandler = onUnload;
    window.addEventListener("beforeunload", unloadHandler);
    window.addEventListener("pagehide", unloadHandler);

    if (isMaltCordPresenceEnabled()) begin();
}

export function stopMaltCordPresence() {
    if (!started) return;
    started = false;

    if (changeListener) {
        SettingsStore.removeGlobalChangeListener(changeListener);
        changeListener = undefined;
    }

    if (unloadHandler) {
        window.removeEventListener("beforeunload", unloadHandler);
        window.removeEventListener("pagehide", unloadHandler);
        unloadHandler = undefined;
    }

    if (retryId) {
        clearTimeout(retryId);
        retryId = undefined;
    }

    end();
}
