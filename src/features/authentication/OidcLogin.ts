/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { AuthManager } from '@/features/authentication/AuthManager.ts';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { SubpathUtil } from '@/lib/utils/SubpathUtil.ts';
import { AppStorage } from '@/lib/storage/AppStorage.ts';
import { BaseClient } from '@/lib/requests/client/BaseClient.ts';

export function getOidcEndpoint(): string | undefined {
    try {
        const base = new URL(BaseClient.getConfiguredBaseUrl());
        const subpath = SubpathUtil.getSubpath();
        if (base.origin !== window.location.origin || base.href !== `${window.location.origin}${subpath || '/'}`) {
            return undefined;
        }
        return `${base.href.replace(/\/$/, '')}/api/auth/oidc`;
    } catch {
        return undefined;
    }
}

let oidcFailed = false;
const AUTO_START_KEY = 'oidc-auto-started';

export function hasOidcError(): boolean {
    return oidcFailed;
}

export function clearOidcError(): void {
    oidcFailed = false;
    try {
        AppStorage.session.setItem(AUTO_START_KEY, undefined);
    } catch {
        // A storage error must not undo a successful login.
    }
}

export function autoStartOidcLogin(endpoint: string): void {
    try {
        // Remember the attempt across navigation, including a return via the browser's Back button.
        if (hasOidcError() || AppStorage.session.getItem(AUTO_START_KEY) !== null) {
            return;
        }
        AppStorage.session.setItem(AUTO_START_KEY, true);
    } catch {
        // Leave manual sign-in available if the automatic attempt cannot be recorded.
        return;
    }
    window.location.assign(`${endpoint}/start`);
}

export async function finishOidcLogin(): Promise<void | false> {
    const endpoint = getOidcEndpoint();
    const { pathname, search, hash } = window.location;
    const root = SubpathUtil.getSubpath().replace(/\/$/, '');
    const params = new URLSearchParams(search);
    if (
        (pathname !== root && pathname !== `${root}/`) ||
        !params.getAll('oidc').some((value) => value === 'complete' || value === 'error')
    ) {
        return;
    }

    oidcFailed = true;
    try {
        const attempt = params.get('oidcAttempt');
        const complete =
            !!attempt && /^[!-~]+$/.test(attempt) && params.size === 2 && params.get('oidc') === 'complete' && !hash;

        // Consume the callback before starting the single-use exchange or mounting the router.
        try {
            window.history.replaceState(window.history.state, '', `${pathname}?oidc=error`);
        } catch {
            if (search !== '?oidc=error') {
                window.location.replace(`${pathname}?oidc=error`);
                return false;
            }
            return;
        } finally {
            AuthManager.startOidcLogin();
        }
        window.history.replaceState(window.history.state, '', pathname);
        if (!complete || !endpoint || endpoint !== getOidcEndpoint()) {
            return;
        }

        const response = await fetch(`${endpoint}/redeem`, {
            method: 'POST',
            credentials: 'same-origin',
            redirect: 'error',
            cache: 'no-store',
            headers: {
                'X-Suwayomi-OIDC': 'redeem',
                'X-Suwayomi-OIDC-Attempt': attempt,
            },
            signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) {
            return;
        }
        const { accessToken, refreshToken } = await response.json();
        if (typeof accessToken !== 'string' || typeof refreshToken !== 'string' || !refreshToken.trim()) {
            return;
        }
        AuthManager.setTokens(accessToken, refreshToken, AppStorage.session);
    } catch {
        AuthManager.removeAccessToken();
        return;
    }

    // The first GET_ABOUT must carry the new access token.
    AuthManager.setAuthRequired(true);
    AuthManager.setAuthInitialized(true);
    requestManager.processQueues();
    clearOidcError();
}
