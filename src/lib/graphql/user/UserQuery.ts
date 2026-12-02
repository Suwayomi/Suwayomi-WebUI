/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import gql from 'graphql-tag';
import { USER_SETTINGS } from '@/lib/graphql/user/UserFragments.ts';

export const GET_USER_SETTINGS = gql`
    ${USER_SETTINGS}
    query GET_USER_SETTINGS {
        userSettings {
            ...USER_SETTINGS
        }
    }
`;
