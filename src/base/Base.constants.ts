/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { msg } from '@lingui/core/macro';
import { d } from 'koration';

export const STABLE_EMPTY_OBJECT = Object.freeze({}) as never;

export const STABLE_EMPTY_ARRAY = Object.freeze([]) as never[];

export const REQUEST_TIMEOUT = d(20).seconds.inWholeMilliseconds;

export const REQUEST_TIMEOUT_ERROR = msg`The server is taking too long to respond. Please try again.`;
