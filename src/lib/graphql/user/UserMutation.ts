/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import gql from 'graphql-tag';
import { USER_SETTINGS } from '@/lib/graphql/user/UserFragments.ts';

export const USER_LOGIN = gql`
    mutation USER_LOGIN($password: String!, $username: String!) {
        login(input: { password: $password, username: $username }) {
            accessToken
            refreshToken
        }
    }
`;

export const REFRESH_ACCESS_TOKEN = gql`
    mutation REFRESH_ACCESS_TOKEN($refreshToken: String!) {
        refreshToken(input: { refreshToken: $refreshToken }) {
            accessToken
        }
    }
`;

export const RESET_USER_SETTINGS = gql`
    ${USER_SETTINGS}
    mutation RESET_USER_SETTINGS($input: ResetUserSettingsInput!) {
        resetUserSettings(input: $input) {
            userSettings {
                ...USER_SETTINGS
            }
        }
    }
`;

export const UPDATE_USER_SETTINGS = gql`
    ${USER_SETTINGS}
    mutation UPDATE_USER_SETTINGS($input: SetUserSettingsInput!) {
        setUserSettings(input: $input) {
            userSettings {
                ...USER_SETTINGS
            }
        }
    }
`;
