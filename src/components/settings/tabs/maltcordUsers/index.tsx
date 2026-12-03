/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { Button } from "@components/Button";
import { Heading } from "@components/Heading";
import { Paragraph } from "@components/Paragraph";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { Switch } from "@components/Switch";
import {
    fetchMaltCordUsers,
    isMaltCordPresenceEnabled,
    MaltCordUser,
    setMaltCordPresenceEnabled
} from "@utils/maltcordPresence";
import { Avatar, IconUtils, React } from "@webpack/common";

function formatLastSeen(iso: string) {
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return "unknown";

    const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000));

    if (seconds < 60) return "just now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;

    return new Date(then).toLocaleDateString();
}

function UserRow({ user }: { user: MaltCordUser; }) {
    const name = user.display_name || user.username;
    const showHandle = Boolean(user.display_name && user.display_name !== user.username);

    return (
        <div className="vc-maltcord-user">
            <Avatar
                src={user.avatar ?? IconUtils.getDefaultAvatarURL(user.id)}
                size="SIZE_40"
                status={user.online ? "online" : "offline"}
            />
            <div className="vc-maltcord-user-info">
                <div className="vc-maltcord-user-name">{name}</div>
                {showHandle && <div className="vc-maltcord-user-handle">@{user.username}</div>}
            </div>
            <div className="vc-maltcord-user-status">
                {user.online ? "Online" : `Last seen ${formatLastSeen(user.last_seen)}`}
            </div>
        </div>
    );
}

function UserSection({ title, users }: { title: string; users: MaltCordUser[]; }) {
    if (!users.length) return null;

    return (
        <div className="vc-maltcord-users-section">
            <div className="vc-maltcord-users-section-title">{title}</div>
            {users.map(user => <UserRow key={user.id} user={user} />)}
        </div>
    );
}

function MaltCordUsersTab() {
    const [users, setUsers] = React.useState<MaltCordUser[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [updatedAt, setUpdatedAt] = React.useState<number | null>(null);
    const [sharing, setSharing] = React.useState(isMaltCordPresenceEnabled());

    const load = React.useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            setUsers(await fetchMaltCordUsers());
            setUpdatedAt(Date.now());
        } catch (e) {
            setError(String(e));
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        load();
    }, [load]);

    const online = users.filter(user => user.online);
    const offline = users.filter(user => !user.online);

    return (
        <SettingsTab>
            <div className="vc-maltcord-users-header">
                <div>
                    <Heading className="vc-maltcord-users-title">Users</Heading>
                    <Paragraph>
                        Everyone who has used MaltCord. A user counts as online when MaltCord checked in
                        within the last 35 minutes.
                    </Paragraph>
                </div>
                <Button size="small" onClick={load} disabled={loading}>
                    {loading ? "Loading…" : "Refresh"}
                </Button>
            </div>

            <div className="vc-maltcord-users-sharing">
                <div>
                    <div className="vc-maltcord-users-sharing-title">Share my profile</div>
                    <div className="vc-maltcord-users-sharing-desc">
                        Send your Discord ID, username and avatar so you appear in this list. Turn this
                        off to be removed from the online list.
                    </div>
                </div>
                <Switch
                    checked={sharing}
                    onChange={value => {
                        setSharing(value);
                        setMaltCordPresenceEnabled(value);
                    }}
                />
            </div>

            <div className="vc-maltcord-users-counts">
                <span><b>{online.length}</b> online</span>
                <span><b>{users.length}</b> total</span>
                {updatedAt && (
                    <span className="vc-maltcord-users-updated">
                        Updated {formatLastSeen(new Date(updatedAt).toISOString())}
                    </span>
                )}
            </div>

            {error && (
                <div className="vc-maltcord-users-error">
                    Couldn&apos;t load the user list: {error}
                </div>
            )}

            {!loading && !error && !users.length && (
                <div className="vc-maltcord-users-empty">
                    No users yet. You&apos;re the first!
                </div>
            )}

            <UserSection title={`Online — ${online.length}`} users={online} />
            <UserSection title={`Offline — ${offline.length}`} users={offline} />
        </SettingsTab>
    );
}

export default wrapTab(MaltCordUsersTab, "Users");
