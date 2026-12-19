/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { Confirmation } from '@/base/AppAwaitableComponent.ts';
import { defaultPromiseErrorHandler } from '@/lib/DefaultPromiseErrorHandler.ts';
import { useLingui } from '@lingui/react/macro';
import type { ButtonProps } from '@mui/material/Button';
import Button from '@mui/material/Button';
import type { StackProps } from '@mui/material/Stack';
import Stack from '@mui/material/Stack';
import type { TypographyProps } from '@mui/material/Typography';
import Typography from '@mui/material/Typography';
import { MUIUtil } from '@/lib/mui/MUI.util.ts';

export const TextPreview = ({
    title,
    fullText,
    preview,
    previewCharLength = 200,
    slots,
}: {
    title: string;
    fullText: string;
    preview?: string;
    previewCharLength?: number;
    slots?: {
        stack?: StackProps;
        typography?: TypographyProps;
        button?: Omit<ButtonProps, 'onClick'>;
    };
}) => {
    const { t } = useLingui();

    const tmpPreview = preview ?? fullText;
    const isPreviewTooLong = (tmpPreview?.length ?? 0) > previewCharLength;
    const actualPreview = isPreviewTooLong ? `${tmpPreview?.slice(0, previewCharLength)}…` : tmpPreview;

    const showButton = isPreviewTooLong || fullText !== actualPreview;

    return (
        <Stack {...slots?.stack} sx={MUIUtil.mergeSx({}, slots?.stack?.sx)}>
            <Typography {...slots?.typography}>{actualPreview}</Typography>
            {showButton && (
                <Button
                    {...slots?.button}
                    {...MUIUtil.preventRippleProp({
                        onMouseDown: slots?.button?.onMouseDown,
                        onTouchStart: slots?.button?.onTouchStart,
                    })}
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        Confirmation.show({
                            title,
                            message: fullText,
                            actions: {
                                cancel: { show: false },
                                confirm: {
                                    title: t`Close`,
                                },
                            },
                        }).catch(defaultPromiseErrorHandler(`TextPreview: - ${title} - ${fullText}`));
                    }}
                    size="small"
                >
                    {t`Show more`}
                </Button>
            )}
        </Stack>
    );
};
