/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import '@apollo/client';
import type { RequestAppContext } from '@/lib/requests/Client.types.ts';

declare module '@apollo/client' {
    interface DefaultContext extends RequestAppContext {
        fetchOptions?: {
            signal?: AbortSignal;
        };
    }
}
