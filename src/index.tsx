/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@/base/AppSession.ts';
import '@/index.css';
import '@/polyfill.manual';
import { initializeLocalization } from '@/i18n';
import '@/lib/dayjs/Setup.ts';
import '@/lib/koration/Setup.ts';
import '@/lib/PointerDeviceUtil.ts';
import { App } from '@/App';
import { finishOidcLogin } from '@/features/authentication/OidcLogin.ts';
import { defaultPromiseErrorHandler } from '@/lib/DefaultPromiseErrorHandler.ts';

initializeLocalization().catch(defaultPromiseErrorHandler('i18n', true));

const container = document.getElementById('root');
const root = createRoot(container!);
// A restored document can retain an access token from before a later OIDC login.
window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        window.location.reload();
    }
});

void finishOidcLogin().then((ready) => {
    if (ready === false) {
        return;
    }
    root.render(
        <StrictMode>
            <App />
        </StrictMode>,
    );
});
