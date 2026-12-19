/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { extractGraphqlExceptionInfo, getErrorMessage } from '@/lib/HelperFunctions.ts';
import { TextPreview } from '@/base/components/texts/TextPreview';
import type { ComponentProps } from 'react';

export const ErrorPreview = ({
    error,
    ...textPreviewProps
}: { error: unknown } & Omit<ComponentProps<typeof TextPreview>, 'fullText' | 'preview'>) => {
    const errorMessage = getErrorMessage(error);
    const { isGraphqlException, graphqlError } = extractGraphqlExceptionInfo(errorMessage);

    const preview = isGraphqlException ? graphqlError : errorMessage;

    return <TextPreview {...textPreviewProps} fullText={errorMessage} preview={preview} />;
};
