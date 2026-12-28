/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const capabilityPath = '/api/auth/oidc';
const unauthorized = { errors: [{ message: 'suwayomi.tachidesk.server.user.UnauthorizedException' }] };
const tokens = {
    accessToken: `e30.${Buffer.from(JSON.stringify({ exp: 4102444800 })).toString('base64url')}.fixture`,
    refreshToken: 'fixture-refresh',
};
const emptyConnection = { nodes: [], totalCount: 0, pageInfo: { hasNextPage: false, hasPreviousPage: false } };
const authenticated = {
    aboutServer: { name: 'Demo', version: '1', buildType: 'Stable' },
    aboutWebUI: { version: '1', channel: 'STABLE', flavor: 'WEBUI' },
    userSettings: {},
    metas: emptyConnection,
    categories: emptyConnection,
    mangas: emptyConnection,
    extensions: emptyConnection,
    extensionStores: emptyConnection,
    sources: emptyConnection,
    trackers: emptyConnection,
    downloadStatus: { queue: [], state: 'STOPPED' },
    libraryUpdateStatus: {},
    checkForServerUpdates: [],
    checkForWebUIUpdate: {},
    getWebUIUpdateStatus: {},
    updateStatus: {},
    lastUpdateTimestamp: { timestamp: 0 },
};
let browser;
let server;
let origin;

before(async () => {
    server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
    origin = `http://127.0.0.1:${server.httpServer.address().port}`;
    browser = await chromium.launch({ channel: 'chrome' });
});

after(async () => {
    await browser?.close();
    await server?.close();
});

async function openLogin(t, { capability, outcomes = [], capabilityGate }) {
    const context = await browser.newContext({ locale: 'en-US', serviceWorkers: 'block' });
    t.after(() => context.close());
    const calls = { starts: 0, redeems: 0 };
    const requestingCapability = Promise.withResolvers();
    let invalidRedeems = 0;
    t.after(() => assert.equal(invalidRedeems, 0, 'Redemption must send the POST, origin, headers, and grant cookie'));

    await context.route('**/*', (route) =>
        new URL(route.request().url()).origin === origin ? route.fallback() : route.abort(),
    );
    await context.route(`${origin}/api/graphql`, async (route) => {
        const request = route.request();
        const { operationName } = request.postDataJSON();
        if (operationName === 'USER_LOGIN') {
            return route.fulfill({ json: { data: { login: tokens } } });
        }
        if (operationName === 'REFRESH_ACCESS_TOKEN') {
            return route.fulfill({ json: { errors: [{ message: 'Expired refresh token' }] } });
        }
        const authorized = (await request.headerValue('authorization')) === `Bearer ${tokens.accessToken}`;
        const authMode = capability.json?.required ? 'OIDC_ONLY' : 'UI_LOGIN';
        const data = { ...authenticated, settings: { authMode } };
        return route.fulfill({ json: authorized ? { data } : unauthorized });
    });
    await context.route(`${origin}${capabilityPath}`, async (route) => {
        requestingCapability.resolve();
        await capabilityGate;
        await route.fulfill(capability);
    });
    await context.route(`${origin}${capabilityPath}/start`, (route) => {
        const outcome = outcomes[calls.starts];
        calls.starts += 1;
        const location = outcome === 'cancel' ? '/?oidc=error' : `/?oidc=complete&oidcAttempt=attempt-${calls.starts}`;
        return route.fulfill({
            status: 302,
            headers: { location, 'Set-Cookie': 'grant=fixture; HttpOnly; SameSite=Lax; Path=/api/auth/oidc/redeem' },
        });
    });
    await context.route(`${origin}${capabilityPath}/redeem`, async (route) => {
        calls.redeems += 1;
        const request = route.request();
        const headers = await request.allHeaders();
        const validRequest =
            request.method() === 'POST' &&
            request.postData() === null &&
            headers.origin === origin &&
            headers['x-suwayomi-oidc'] === 'redeem' &&
            headers['x-suwayomi-oidc-attempt'] === `attempt-${calls.starts}` &&
            headers.cookie === 'grant=fixture' &&
            !headers.authorization;
        if (!validRequest) {
            invalidRedeems += 1;
        }
        const success = validRequest && outcomes[calls.starts - 1] === 'success';
        await route.fulfill({ status: success ? 200 : 403, json: success ? tokens : {} });
    });

    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.goto(origin, { waitUntil: 'commit' });
    return { page, calls, requestingCapability: requestingCapability.promise };
}

const oidcButton = (page) => page.getByRole('button', { name: /^log in with openid connect$/i });
const username = (page) => page.getByRole('textbox', { name: 'Username' });
const loginError = (page) => page.getByText('Could not log in to Suwayomi', { exact: true });
async function waitForLibrary(page) {
    await page.waitForURL(/\/library$/);
    await page.getByText('Library', { exact: true }).first().waitFor();
}
const required = { json: { enabled: true, required: true } };

test('required sign-in starts automatically and can be retried after cancellation', { timeout: 30000 }, async (t) => {
    const capabilityGate = Promise.withResolvers();
    t.after(() => capabilityGate.resolve());
    const { page, calls, requestingCapability } = await openLogin(t, {
        capability: required,
        outcomes: ['cancel', 'success'],
        capabilityGate: capabilityGate.promise,
    });

    await requestingCapability;
    try {
        assert.equal(await username(page).count(), 0);
    } finally {
        capabilityGate.resolve();
    }

    await loginError(page).waitFor();
    assert.deepEqual(calls, { starts: 1, redeems: 0 });
    assert.equal(await username(page).count(), 0);
    assert.equal(new URL(page.url()).search, '');

    await page.reload();
    await oidcButton(page).waitFor();
    assert.equal(calls.starts, 1);
    assert.equal(await username(page).count(), 0);

    await oidcButton(page).click();
    await waitForLibrary(page);
    assert.deepEqual(calls, { starts: 2, redeems: 1 });
    assert.equal(new URL(page.url()).search, '');
});

test('a failed redemption stops at the login page, and sign-in can be repeated after session expiry', async (t) => {
    const { page, calls } = await openLogin(t, { capability: required, outcomes: ['reject', 'success', 'success'] });

    await loginError(page).waitFor();
    assert.deepEqual(calls, { starts: 1, redeems: 1 });
    assert.equal(await username(page).count(), 0);
    await oidcButton(page).click();
    await waitForLibrary(page);
    assert.deepEqual(calls, { starts: 2, redeems: 2 });

    // The fixture rejects a refresh after reload, as an expired or revoked session would.
    await page.reload({ waitUntil: 'commit' });
    await waitForLibrary(page);
    assert.deepEqual(calls, { starts: 3, redeems: 3 });
    assert.equal(new URL(page.url()).search, '');
});

for (const [description, capability, hasOidc] of [
    ['an older server without the endpoint', { status: 404 }, false],
    ['a server with OIDC disabled', { json: { enabled: false, required: false } }, false],
    ['a server that omits required', { json: { enabled: true } }, true],
]) {
    test(`password sign-in still works on ${description}`, async (t) => {
        const { page, calls } = await openLogin(t, { capability });
        await username(page).fill('fixture-user');
        await page.getByLabel('Password', { exact: true }).fill('fixture-password');
        assert.equal(await oidcButton(page).isVisible(), hasOidc);
        assert.equal(calls.starts, 0);
        await page.getByRole('button', { name: /^log in$/i }).click();
        await waitForLibrary(page);
        assert.deepEqual(calls, { starts: 0, redeems: 0 });
    });
}
