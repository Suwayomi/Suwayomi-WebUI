/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Switch from '@mui/material/Switch';
import { ListSubheader } from '@/base/components/lists/ListSubheader.tsx';
import { useLingui } from '@lingui/react/macro';
import { plural } from '@lingui/core/macro';
import { TextSetting } from '@/base/components/settings/text/TextSetting.tsx';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { DownloadAheadSetting } from '@/features/downloads/components/DownloadAheadSetting.tsx';
import {
    createUpdateMetadataServerSettings,
    useMetadataServerSettings,
} from '@/features/settings/services/ServerSettingsMetadata.ts';
import { DeleteChaptersWhileReadingSetting } from '@/features/downloads/components/DeleteChaptersWhileReadingSetting.tsx';
import { CategoriesInclusionSetting } from '@/features/category/components/CategoriesInclusionSetting.tsx';
import { NumberSetting } from '@/base/components/settings/NumberSetting.tsx';
import { LoadingPlaceholder } from '@/base/components/feedback/LoadingPlaceholder.tsx';
import { EmptyViewAbsoluteCentered } from '@/base/components/feedback/EmptyViewAbsoluteCentered.tsx';
import { defaultPromiseErrorHandler } from '@/lib/DefaultPromiseErrorHandler.ts';
import type {
    GetCategoriesSettingsQuery,
    GetCategoriesSettingsQueryVariables,
} from '@/lib/graphql/generated/graphql.ts';
import { GET_CATEGORIES_SETTINGS } from '@/lib/graphql/category/CategoryQuery.ts';
import type { MetadataDownloadSettings } from '@/features/downloads/Downloads.types.ts';
import type { ServerSettings } from '@/features/settings/Settings.types.ts';
import { getErrorMessage } from '@/lib/HelperFunctions.ts';
import { useAppTitle } from '@/features/navigation-bar/hooks/useAppTitle.ts';
import { ListItemLink } from '@/base/components/lists/ListItemLink.tsx';
import { AppRoutes } from '@/base/AppRoute.constants.ts';
import { Notifications } from '@/base/notification/Notifications.ts';
import type { UserSettings } from '@/lib/graphql/generated/graphql-base.types.ts';

type ServerDownloadSettings = Pick<ServerSettings, 'downloadAsCbz' | 'downloadsPath' | 'downloadConversions'>;
type UserDownloadSettings = Pick<
    UserSettings,
    | 'autoDownloadNewChapters'
    | 'autoDownloadNewChaptersLimit'
    | 'excludeEntryWithUnreadChapters'
    | 'autoDownloadIgnoreReUploads'
>;
type DownloadSettingsType = ServerDownloadSettings & UserDownloadSettings;

export const DownloadSettings = () => {
    const { t } = useLingui();

    useAppTitle(t`Downloads`);

    const categories = requestManager.useGetCategories<GetCategoriesSettingsQuery, GetCategoriesSettingsQueryVariables>(
        GET_CATEGORIES_SETTINGS,
    );
    const serverSettingsRequest = requestManager.useGetServerSettings();
    const userSettingsRequest = requestManager.useGetUserSettings();
    const [mutateServerSettings] = requestManager.useUpdateServerSettings();
    const [mutateUserSettings] = requestManager.useUpdateUserSettings();
    const {
        settings: metadataSettings,
        loading: areMetadataServerSettingsLoading,
        request: { error: metadataServerSettingsError, refetch: refetchMetadataServerSettings },
    } = useMetadataServerSettings();

    const loading =
        serverSettingsRequest.loading ||
        areMetadataServerSettingsLoading ||
        categories.loading ||
        userSettingsRequest.loading;
    if (loading) {
        return <LoadingPlaceholder />;
    }

    const error =
        serverSettingsRequest.error ?? metadataServerSettingsError ?? categories.error ?? userSettingsRequest.error;
    if (error) {
        return (
            <EmptyViewAbsoluteCentered
                message={t`Unable to load data`}
                messageExtra={getErrorMessage(error)}
                retry={() => {
                    if (serverSettingsRequest.error) {
                        serverSettingsRequest
                            .refetch()
                            .catch(defaultPromiseErrorHandler('DownloadSettings::refetchServerSettings'));
                    }

                    if (metadataServerSettingsError) {
                        refetchMetadataServerSettings().catch(
                            defaultPromiseErrorHandler('refetchMetadataServerSettings::'),
                        );
                    }

                    if (categories.error) {
                        categories.refetch().catch(defaultPromiseErrorHandler('LibrarySettings::refetchCategories'));
                    }

                    if (userSettingsRequest.error) {
                        userSettingsRequest
                            .refetch()
                            .catch(defaultPromiseErrorHandler('LibrarySettings::refetchUserSettings'));
                    }
                }}
            />
        );
    }

    const serverSettings = serverSettingsRequest.data!.settings;
    const { userSettings } = userSettingsRequest.data!;

    const updateServerSettings = <Setting extends keyof ServerDownloadSettings>(
        setting: Setting,
        value: DownloadSettingsType[Setting],
    ): Promise<any> => {
        const mutation = mutateServerSettings({ variables: { input: { settings: { [setting]: value } } } });
        mutation.catch((e) => Notifications.error(t`Failed to save changes`, getErrorMessage(e)));

        return mutation;
    };
    const updateUserSettings = <Setting extends keyof UserDownloadSettings>(
        setting: Setting,
        value: DownloadSettingsType[Setting],
    ): Promise<any> => {
        const mutation = mutateUserSettings({ variables: { input: { userSettings: { [setting]: value } } } });
        mutation.catch((e) => Notifications.error(t`Failed to save changes`, getErrorMessage(e)));

        return mutation;
    };

    const updateMetadataSetting = createUpdateMetadataServerSettings<keyof MetadataDownloadSettings>((e) =>
        Notifications.error(t`Failed to save changes`, getErrorMessage(e)),
    );

    return (
        <List sx={{ pt: 0 }}>
            <TextSetting
                settingName={t`Download location`}
                dialogDescription={t`The path to the directory on the server where downloaded files should get saved in`}
                value={serverSettings?.downloadsPath}
                settingDescription={serverSettings?.downloadsPath.length ? serverSettings.downloadsPath : t`Default`}
                handleChange={(path) => updateServerSettings('downloadsPath', path)}
            />
            <ListItem>
                <ListItemText primary={t`Save as CBZ archive`} />
                <Switch
                    edge="end"
                    checked={serverSettings?.downloadAsCbz}
                    onChange={(e) => updateServerSettings('downloadAsCbz', e.target.checked)}
                />
            </ListItem>
            <ListItemLink to={AppRoutes.settings.children.images.children.processingDownloads.path}>
                <ListItemText primary={t`Image download processing`} />
            </ListItemLink>
            <List
                subheader={
                    <ListSubheader component="div" id="download-settings-auto-delete-downloads">
                        {t`Delete chapters`}
                    </ListSubheader>
                }
            >
                <ListItem>
                    <ListItemText primary={t`Delete chapter after manually marking it as read`} />
                    <Switch
                        edge="end"
                        checked={metadataSettings.deleteChaptersManuallyMarkedRead}
                        onChange={(e) => updateMetadataSetting('deleteChaptersManuallyMarkedRead', e.target.checked)}
                    />
                </ListItem>
                <DeleteChaptersWhileReadingSetting
                    chapterToDelete={metadataSettings.deleteChaptersWhileReading}
                    handleChange={(chapterToDelete) =>
                        updateMetadataSetting('deleteChaptersWhileReading', chapterToDelete)
                    }
                />
                <ListItem>
                    <ListItemText primary={t`Allow deleting bookmarked chapters`} />
                    <Switch
                        edge="end"
                        checked={metadataSettings.deleteChaptersWithBookmark}
                        onChange={(e) => updateMetadataSetting('deleteChaptersWithBookmark', e.target.checked)}
                    />
                </ListItem>
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="download-settings-auto-download">
                        {t`Auto-download`}
                    </ListSubheader>
                }
            >
                <ListItem>
                    <ListItemText primary={t`Download new chapters`} />
                    <Switch
                        edge="end"
                        checked={userSettings?.autoDownloadNewChapters}
                        onChange={(e) => updateUserSettings('autoDownloadNewChapters', e.target.checked)}
                    />
                </ListItem>
                <NumberSetting
                    disabled={!userSettings?.autoDownloadNewChapters}
                    settingTitle={t`Chapter download limit`}
                    dialogDescription={t`Limit the amount of new chapters that are going to get downloaded.`}
                    value={userSettings?.autoDownloadNewChaptersLimit ?? 0}
                    settingValue={
                        !userSettings.autoDownloadNewChaptersLimit
                            ? t`None`
                            : plural(userSettings.autoDownloadNewChaptersLimit, {
                                  one: '# Chapter',
                                  other: '# Chapters',
                              })
                    }
                    defaultValue={0}
                    minValue={0}
                    maxValue={20}
                    showSlider
                    valueUnit={t`Chapter`}
                    handleUpdate={(autoDownloadNewChaptersLimit) =>
                        updateUserSettings('autoDownloadNewChaptersLimit', autoDownloadNewChaptersLimit)
                    }
                />
                <ListItem>
                    <ListItemText primary={t`Ignore automatic chapter downloads for entries with unread chapters`} />
                    <Switch
                        edge="end"
                        checked={userSettings?.excludeEntryWithUnreadChapters}
                        onChange={(e) => updateUserSettings('excludeEntryWithUnreadChapters', e.target.checked)}
                        disabled={!userSettings?.autoDownloadNewChapters}
                    />
                </ListItem>
                <ListItem>
                    <ListItemText primary={t`Ignore re-uploaded chapters`} />
                    <Switch
                        edge="end"
                        checked={userSettings?.autoDownloadIgnoreReUploads}
                        onChange={(e) => updateUserSettings('autoDownloadIgnoreReUploads', e.target.checked)}
                        disabled={!userSettings?.autoDownloadNewChapters}
                    />
                </ListItem>
                <CategoriesInclusionSetting
                    categories={categories.data!.categories.nodes}
                    includeField="includeInDownload"
                    dialogText={t`Entries in excluded categories will not be downloaded even if they are also in included categories`}
                />
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="download-settings-download-ahead">
                        {t`Download ahead`}
                    </ListSubheader>
                }
            >
                <DownloadAheadSetting downloadAheadLimit={metadataSettings.downloadAheadLimit} />
            </List>
        </List>
    );
};
