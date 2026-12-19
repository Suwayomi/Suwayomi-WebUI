/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import type { MessageDescriptor } from '@lingui/core';
import type { CustomContentProps, VariantType } from 'notistack';
import { closeSnackbar, SnackbarContent } from 'notistack';
import type { ForwardedRef } from 'react';
import { Fragment, memo } from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import { useTheme } from '@mui/material/styles';
import { useLingui } from '@lingui/react/macro';
import { msg } from '@lingui/core/macro';
import { MediaQuery } from '@/base/utils/MediaQuery.tsx';
import { ErrorPreview } from '@/base/components/feedback/ErrorPreview.tsx';

const SNACKBAR_VARIANT_TO_TRANSLATION: Record<VariantType, MessageDescriptor> = {
    default: msg`Information`,
    info: msg`Information`,
    success: msg`Success`,
    warning: msg`Warning`,
    error: msg`Error`,
};

export const SnackbarWithDescription = memo(
    ({
        id,
        message,
        description,
        variant,
        action,
        ref,
    }: CustomContentProps & {
        description?: string;
        ref?: ForwardedRef<HTMLDivElement>;
    }) => {
        const { t } = useLingui();
        const theme = useTheme();

        const severity = variant === 'default' ? 'info' : variant;
        const finalAction = typeof action === 'function' ? action(id) : action;

        const TitleComponent = description?.length ? AlertTitle : Fragment;

        return (
            <SnackbarContent ref={ref}>
                <Alert
                    elevation={1}
                    severity={severity}
                    action={finalAction}
                    sx={{
                        wordBreak: 'break-word',
                        minWidth: '300px',
                        [theme.breakpoints.down(MediaQuery.MOBILE_WIDTH)]: {
                            maxWidth: '100dvw',
                        },
                        [theme.breakpoints.between(MediaQuery.MOBILE_WIDTH, MediaQuery.TABLET_WIDTH)]: {
                            maxWidth: '75dvw',
                        },
                        [theme.breakpoints.up(MediaQuery.TABLET_WIDTH)]: {
                            maxWidth: '50dvw',
                        },
                    }}
                    onClose={() => closeSnackbar(id)}
                >
                    <TitleComponent>{message}</TitleComponent>
                    <ErrorPreview
                        title={typeof message === 'string' ? message : t(SNACKBAR_VARIANT_TO_TRANSLATION[variant])}
                        error={description}
                        slots={{
                            stack: {
                                sx: { alignItems: 'start' },
                            },
                            typography: {
                                variant: 'body2',
                            },
                        }}
                    />
                </Alert>
            </SnackbarContent>
        );
    },
);
