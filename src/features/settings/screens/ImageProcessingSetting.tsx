/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useLingui } from '@lingui/react/macro';
import {
    IMAGE_PROCESSING_TYPE_TO_SETTING,
    IMAGE_PROCESSING_TYPE_TO_TRANSLATION,
} from '@/features/settings/Settings.constants.ts';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { ImageProcessingType } from '@/features/settings/Settings.types.ts';
import { LoadingPlaceholder } from '@/base/components/feedback/LoadingPlaceholder.tsx';
import { EmptyViewAbsoluteCentered } from '@/base/components/feedback/EmptyViewAbsoluteCentered.tsx';
import { defaultPromiseErrorHandler } from '@/lib/DefaultPromiseErrorHandler.ts';
import { useAppTitle } from '@/features/navigation-bar/hooks/useAppTitle.ts';
import {
    addStableIdToConversions,
    containsInvalidConversion,
    didUpdateConversions,
    isDuplicateConversion,
    maybeAddDefault,
    normalizeConversions,
    toValidServerConversions,
} from '@/features/settings/ImageProcessing.utils.ts';
import { Processing } from '@/features/settings/components/images/Processing.tsx';
import type { PartialSettingsType } from '@/lib/graphql/generated/graphql-base.types.ts';
import { Notifications } from '@/base/notification/Notifications.ts';
import { getErrorMessage } from '@/lib/HelperFunctions.ts';
import { STABLE_EMPTY_ARRAY } from '@/base/Base.constants.ts';

export const ImageProcessingSetting = ({ type }: { type: ImageProcessingType }) => {
    const { t } = useLingui();

    useAppTitle(t(IMAGE_PROCESSING_TYPE_TO_TRANSLATION[type]));

    const serverSettingsRequest = requestManager.useGetServerSettings();
    const userSettingsRequest = requestManager.useGetUserSettings();
    const [mutateServerSetting] = requestManager.useUpdateServerSettings();
    const [mutateUserSetting] = requestManager.useUpdateUserSettings();

    const settingKey = IMAGE_PROCESSING_TYPE_TO_SETTING[type];

    const conversions =
        (type === ImageProcessingType.DOWNLOAD
            ? serverSettingsRequest.data?.settings?.downloadConversions
            : userSettingsRequest.data?.userSettings?.serveConversions) ?? STABLE_EMPTY_ARRAY;

    const [tmpConversions, setTmpConversions] = useState(
        normalizeConversions(maybeAddDefault(addStableIdToConversions(conversions))),
    );

    const hasInvalidConversion = containsInvalidConversion(tmpConversions);
    const hasChanged = didUpdateConversions(
        normalizeConversions(maybeAddDefault(addStableIdToConversions(conversions))),
        tmpConversions,
    );

    const updateSetting = (value: PartialSettingsType[typeof settingKey]): Promise<any> => {
        const mutation = (() => {
            if (type === ImageProcessingType.DOWNLOAD) {
                return mutateServerSetting({ variables: { input: { settings: { [settingKey]: value } } } });
            }

            return mutateUserSetting({ variables: { input: { userSettings: { [settingKey]: value } } } });
        })();
        mutation.catch((e) => Notifications.error(t`Failed to save changes`, getErrorMessage(e)));

        return mutation;
    };

    const onSubmit = async () => {
        try {
            await updateSetting(toValidServerConversions(tmpConversions));
        } catch (e) {
            // ignore error
        }
    };

    const loading = serverSettingsRequest.loading || userSettingsRequest.loading;
    if (loading) {
        return <LoadingPlaceholder />;
    }

    const error = serverSettingsRequest.error ?? userSettingsRequest.error;
    if (error) {
        return (
            <EmptyViewAbsoluteCentered
                message={t`Unable to load data`}
                messageExtra={getErrorMessage(error)}
                retry={() => {
                    if (serverSettingsRequest.error) {
                        serverSettingsRequest
                            .refetch()
                            .catch(defaultPromiseErrorHandler('ImageProcessingSetting::refetchServerSettings'));
                    }

                    if (userSettingsRequest.error) {
                        userSettingsRequest
                            .refetch()
                            .catch(defaultPromiseErrorHandler('ImageProcessingSetting::refetchUserSettings'));
                    }
                }}
            />
        );
    }

    return (
        <Stack sx={{ p: 2, gap: 5 }}>
            <Typography>
                {t`In case no MIME-Type is defined, the "default" one will be used for the processing.\nSet the target mode to disabled to prevent processing for a MIME-Type`}
            </Typography>
            <Stack sx={{ flexDirection: 'column', gap: 5 }}>
                {tmpConversions.map((conversion, index) => {
                    const { mimeType } = conversion;

                    const isDuplicate = isDuplicateConversion(mimeType, index, tmpConversions);

                    return (
                        <Processing
                            key={conversion.id}
                            conversion={conversion}
                            isDuplicate={isDuplicate}
                            onChange={(newConversion) => {
                                setTmpConversions((prev) =>
                                    maybeAddDefault(
                                        prev.toSpliced(index, 1, ...(newConversion ? [newConversion] : [])),
                                    ),
                                );
                            }}
                        />
                    );
                })}
            </Stack>
            <Stack
                direction="row"
                sx={{
                    gap: 1,
                }}
            >
                <Button
                    variant="outlined"
                    onClick={() => {
                        setTmpConversions((prev) => [
                            ...prev,
                            ...addStableIdToConversions([
                                {
                                    mimeType: '',
                                    target: '',
                                    compressionLevel: null,
                                    headers: null,
                                    callTimeout: null,
                                    connectTimeout: null,
                                },
                            ]),
                        ]);
                    }}
                >
                    {t`Add`}
                </Button>
                <Button variant="contained" disabled={hasInvalidConversion || !hasChanged} onClick={onSubmit}>
                    {t`Save`}
                </Button>
            </Stack>
        </Stack>
    );
};
