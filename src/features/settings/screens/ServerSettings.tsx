/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useMemo } from 'react';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Switch from '@mui/material/Switch';
import { d } from 'koration';
import { Trans, useLingui } from '@lingui/react/macro';
import { plural, t as translate } from '@lingui/core/macro';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { TextSetting } from '@/base/components/settings/text/TextSetting.tsx';
import { NumberSetting } from '@/base/components/settings/NumberSetting.tsx';
import { SelectSetting } from '@/base/components/settings/SelectSetting.tsx';
import { LoadingPlaceholder } from '@/base/components/feedback/LoadingPlaceholder.tsx';
import { EmptyViewAbsoluteCentered } from '@/base/components/feedback/EmptyViewAbsoluteCentered.tsx';
import { defaultPromiseErrorHandler } from '@/lib/DefaultPromiseErrorHandler.ts';
import {
    createUpdateMetadataServerSettings,
    useMetadataServerSettings,
} from '@/features/settings/services/ServerSettingsMetadata.ts';
import type { MetadataUpdateSettings } from '@/features/app-updates/AppUpdateChecker.types.ts';
import { getErrorMessage } from '@/lib/HelperFunctions.ts';
import { useAppTitle } from '@/features/navigation-bar/hooks/useAppTitle.ts';
import type { PartialSettingsTypeInput, PartialUserSettingsType } from '@/lib/graphql/generated/graphql-base.types.ts';
import {
    AuthMode,
    CbzMediaType,
    DatabaseType,
    SortOrder,
    StartSyncResult,
    SyncState,
} from '@/lib/graphql/generated/graphql-base.types.ts';
import {
    AUTH_MODES_SELECT_VALUES,
    JWT_ACCESS_TOKEN_EXPIRY,
    JWT_REFRESH_TOKEN_EXPIRY,
    OIDC_ONLY_SELECT_VALUES,
    SYNC_INTERVAL_CUSTOM_VALUE,
    SYNC_INTERVAL_SELECT_VALUES,
    SYNC_INTERVAL_SELECT_VALUES_WITH_CUSTOM,
    SYNC_INTERVAL_VALUES,
    SYNC_SETTINGS_HIDDEN_BACKUP_FLAGS,
    SYNC_START_RESULT_TRANSLATION,
    SYNC_STATE_TRANSLATION,
} from '@/features/settings/Settings.constants.ts';
import { ServerAddressSetting } from '@/features/settings/components/ServerAddressSetting.tsx';
import { AuthManager } from '@/features/authentication/AuthManager.ts';
import type {
    ServerSettings as ServerSettingsType,
    UserSettings as UserSettingsType,
} from '@/features/settings/Settings.types.ts';
import { KoreaderSyncSettings } from '@/features/settings/components/koreaderSync/KoreaderSyncSettings.tsx';
import { Confirmation } from '@/base/AppAwaitableComponent.ts';
import { BackupFlagInclusionDialog } from '@/features/backup/component/BackupFlagInclusionDialog.tsx';
import ListItemButton from '@mui/material/ListItemButton';
import { AwaitableComponent } from 'awaitable-component';
import { convertToAutoBackupFlags, getAutoBackupFlagsInfo } from '@/features/backup/Backup.utils.ts';
import type { BackupFlagInclusionState } from '@/features/backup/Backup.types.ts';
import { getDateString } from '@/base/utils/DateHelper.ts';
import { ListSubheader } from '@/base/components/lists/ListSubheader.tsx';
import { Notifications } from '@/base/notification/Notifications.ts';
import { BasicAuthDeprecationReminder } from '@/base/notification/BasicAuthDeprecationReminder.ts';

const convertSyncDataToBackupFlags = (settings: UserSettingsType): BackupFlagInclusionState => ({
    includeManga: settings.syncDataManga,
    includeChapters: settings.syncDataChapters,
    includeCategories: settings.syncDataCategories,
    includeHistory: settings.syncDataHistory,
    includeTracking: settings.syncDataTracking,
    includeClientData: false,
    includeUserSettings: false,
    includeServerSettings: false,
});

const convertBackupFlagsToSyncData = (flags: BackupFlagInclusionState): PartialSettingsTypeInput => ({
    syncDataManga: flags.includeManga,
    syncDataChapters: flags.includeChapters,
    syncDataCategories: flags.includeCategories,
    syncDataHistory: flags.includeHistory,
    syncDataTracking: flags.includeTracking,
});

const getLogFilesCleanupDisplayValue = (ttl: number): string => {
    if (ttl === 0) {
        return translate`Never`;
    }

    return plural(ttl, {
        one: 'Delete log files that are older than # day',
        other: 'Delete log files that are older than # days',
    });
};

export const ServerSettings = () => {
    const { t } = useLingui();

    useAppTitle(t`Server`);

    const syncStatusRequest = requestManager.useGetSyncStatus();
    const {
        settings: { serverInformAvailableUpdate, serverInformVersionUpdated },
        loading: areMetadataServerSettingsLoading,
        request: { error: metadataServerSettingsError, refetch: refetchServerMetadataSettings },
    } = useMetadataServerSettings();
    const updateMetadataServerSettings = createUpdateMetadataServerSettings<
        keyof Pick<MetadataUpdateSettings, 'serverInformAvailableUpdate' | 'serverInformVersionUpdated'>
    >((e) => Notifications.error(t`Failed to save changes`, getErrorMessage(e)));

    const serverSettingsRequest = requestManager.useGetServerSettings();
    const userSettingsRequest = requestManager.useGetUserSettings();
    const [mutateServerSettings] = requestManager.useUpdateServerSettings();
    const [mutateUserSettings] = requestManager.useUpdateUserSettings();

    const koSyncStatus = requestManager.useKoSyncStatus();
    const clearWebViewCookiesCache = requestManager.useClearWebViewCookiesCache();

    const updateServerSetting = async <Setting extends keyof ServerSettingsType>(
        setting: Setting,
        value: ServerSettingsType[Setting],
        onCompletion?: (success: boolean) => void,
    ) => {
        try {
            await mutateServerSettings({ variables: { input: { settings: { [setting]: value } } } });
            onCompletion?.(true);
        } catch (e) {
            Notifications.error(t`Failed to save changes`, getErrorMessage(e));
            onCompletion?.(false);
        }
    };
    const updateUserSetting = async <Setting extends keyof UserSettingsType>(
        setting: Setting,
        value: UserSettingsType[Setting],
        onCompletion?: (success: boolean) => void,
    ) => {
        try {
            await mutateUserSettings({ variables: { input: { userSettings: { [setting]: value } } } });
            onCompletion?.(true);
        } catch (e) {
            Notifications.error(t`Failed to save changes`, getErrorMessage(e));
            onCompletion?.(false);
        }
    };
    const updateUserSettings = async (settings: PartialUserSettingsType, onCompletion?: (success: boolean) => void) => {
        try {
            await mutateUserSettings({ variables: { input: { userSettings: settings } } });
            onCompletion?.(true);
        } catch (e) {
            Notifications.error(t`Failed to save changes`, getErrorMessage(e));
            onCompletion?.(false);
        }
    };

    const localSettings = useMemo(
        () => (
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-client">
                        {t`Client`}
                    </ListSubheader>
                }
            >
                <ServerAddressSetting />
                <ListItem>
                    <ListItemText
                        primary={t`Inform about version update`}
                        secondary={t`Shows a dialog in case the version of the server has changed`}
                    />
                    <Switch
                        edge="end"
                        checked={serverInformVersionUpdated}
                        onChange={(e) => updateMetadataServerSettings('serverInformVersionUpdated', e.target.checked)}
                    />
                </ListItem>
                <ListItem>
                    <ListItemText
                        primary={t`Inform about available update`}
                        secondary={t`Shows a dialog in case a new version is available`}
                    />
                    <Switch
                        edge="end"
                        checked={serverInformAvailableUpdate}
                        onChange={(e) => updateMetadataServerSettings('serverInformAvailableUpdate', e.target.checked)}
                    />
                </ListItem>
            </List>
        ),
        [serverInformVersionUpdated, serverInformAvailableUpdate],
    );

    const loading =
        areMetadataServerSettingsLoading ||
        serverSettingsRequest.loading ||
        koSyncStatus.loading ||
        userSettingsRequest.loading;
    if (loading) {
        return (
            <>
                {localSettings}
                <LoadingPlaceholder />
            </>
        );
    }

    const error =
        metadataServerSettingsError ?? serverSettingsRequest.error ?? koSyncStatus.error ?? userSettingsRequest.error;
    if (error) {
        return (
            <>
                {localSettings}
                <EmptyViewAbsoluteCentered
                    message={t`Unable to load data`}
                    messageExtra={getErrorMessage(error)}
                    retry={() => {
                        if (metadataServerSettingsError) {
                            refetchServerMetadataSettings().catch(
                                defaultPromiseErrorHandler('ServerSettings::refetchServerMetadataSettings'),
                            );
                        }

                        if (serverSettingsRequest) {
                            serverSettingsRequest
                                .refetch()
                                .catch(defaultPromiseErrorHandler('ServerSettings::refetchServerSettings'));
                        }

                        if (koSyncStatus.error) {
                            koSyncStatus
                                .refetch()
                                .catch(defaultPromiseErrorHandler('ServerSettings::koSyncStatus.refetch'));
                        }

                        if (userSettingsRequest) {
                            userSettingsRequest
                                .refetch()
                                .catch(defaultPromiseErrorHandler('ServerSettings::refetchUserSettings'));
                        }
                    }}
                />
            </>
        );
    }

    const serverSettings = serverSettingsRequest.data!.settings;
    const { userSettings } = userSettingsRequest.data!;
    const koreaderSyncStatus = koSyncStatus.data!.koSyncStatus;
    const isOidcOnly = serverSettings.authMode === AuthMode.OidcOnly;
    const authModeDisabled = isOidcOnly || !serverSettings.authUsername?.trim() || !serverSettings.authPassword?.trim();
    const isH2Database = serverSettings.databaseType === DatabaseType.H2;

    const isCustomSyncInterval = !SYNC_INTERVAL_VALUES.includes(
        d(userSettings.syncInterval).minutes.asWholeMinutes.toISOString(),
    );
    const syncDataFlagsInfo = getAutoBackupFlagsInfo(
        convertToAutoBackupFlags(convertSyncDataToBackupFlags(userSettings)),
        SYNC_SETTINGS_HIDDEN_BACKUP_FLAGS,
    );
    const includedSyncDataText = syncDataFlagsInfo.true;
    const excludedSyncDataText = syncDataFlagsInfo.false;

    const syncStatus = syncStatusRequest.data?.lastSyncStatus;
    const tmpSyncDate = syncStatus?.endDate ?? syncStatus?.startDate;
    const syncDate = tmpSyncDate ? getDateString(Number(tmpSyncDate), true, true) : undefined;
    const syncState = syncStatus?.state;
    const isSyncing = !!syncState && ![SyncState.Success, SyncState.Error].includes(syncState);

    return (
        <List sx={{ pt: 0 }}>
            {localSettings}
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-server-address">
                        {t`Server bindings`}
                    </ListSubheader>
                }
            >
                <TextSetting
                    settingName={t`IP`}
                    handleChange={(ip) => updateServerSetting('ip', ip)}
                    value={serverSettings.ip}
                    placeholder="0.0.0.0"
                />
                <NumberSetting
                    settingTitle={t`Port`}
                    settingValue={serverSettings.port.toString()}
                    handleUpdate={(port) => updateServerSetting('port', port)}
                    value={serverSettings.port}
                    defaultValue={4567}
                    valueUnit={t`Port`}
                />
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-socks-proxy">
                        {t`SOCKS proxy`}
                    </ListSubheader>
                }
            >
                <ListItem>
                    <ListItemText primary={t`Use SOCKS proxy`} />
                    <Switch
                        edge="end"
                        checked={serverSettings.socksProxyEnabled}
                        onChange={(e) => updateServerSetting('socksProxyEnabled', e.target.checked)}
                    />
                </ListItem>
                <SelectSetting<number>
                    settingName={t`SOCKS version`}
                    value={serverSettings.socksProxyVersion}
                    values={[
                        [4, { text: '4' }],
                        [5, { text: '5' }],
                    ]}
                    handleChange={(socksProxyVersion) => updateServerSetting('socksProxyVersion', socksProxyVersion)}
                />
                <TextSetting
                    settingName={t`SOCKS host`}
                    value={serverSettings.socksProxyHost}
                    handleChange={(proxyHost) => updateServerSetting('socksProxyHost', proxyHost)}
                />
                <TextSetting
                    settingName={t`SOCKS port`}
                    value={serverSettings.socksProxyPort}
                    handleChange={(proxyPort) => updateServerSetting('socksProxyPort', proxyPort)}
                />
                <TextSetting
                    settingName={t`SOCKS username`}
                    value={serverSettings.socksProxyUsername}
                    handleChange={(proxyUsername) => updateServerSetting('socksProxyUsername', proxyUsername)}
                />
                <TextSetting
                    settingName={t`SOCKS password`}
                    value={serverSettings.socksProxyPassword}
                    handleChange={(proxyPassword) => updateServerSetting('socksProxyPassword', proxyPassword)}
                    isPassword
                />
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-auth">
                        {t`Authentication`}
                    </ListSubheader>
                }
            >
                <SelectSetting<AuthMode>
                    key={isOidcOnly ? AuthMode.OidcOnly : 'password'}
                    settingName={t`Authentication Mode`}
                    value={serverSettings.authMode}
                    values={isOidcOnly ? OIDC_ONLY_SELECT_VALUES : AUTH_MODES_SELECT_VALUES}
                    handleChange={(mode) => {
                        updateServerSetting('authMode', mode, (success) => {
                            if (!success) {
                                return;
                            }

                            if (mode !== AuthMode.UiLogin) {
                                AuthManager.removeTokens();
                            }

                            if (mode !== AuthMode.BasicAuth) {
                                BasicAuthDeprecationReminder.resolve();
                            } else {
                                BasicAuthDeprecationReminder.start();
                            }

                            AuthManager.setAuthRequired(mode === AuthMode.UiLogin);
                        });
                    }}
                    disabled={authModeDisabled}
                />
                <TextSetting
                    settingName={t`Username`}
                    value={serverSettings.authUsername}
                    validate={(value) => serverSettings.authMode === AuthMode.None || !!value.trim()}
                    handleChange={(authUsername) => updateServerSetting('authUsername', authUsername)}
                />
                <TextSetting
                    settingName={t`Password`}
                    value={serverSettings.authPassword}
                    isPassword
                    validate={(value) => serverSettings.authMode === AuthMode.None || !!value.trim()}
                    handleChange={(authPassword) => updateServerSetting('authPassword', authPassword)}
                />
                {serverSettings.authMode === AuthMode.UiLogin && (
                    <>
                        <TextSetting
                            settingName={t`JWT audience claim`}
                            value={serverSettings.jwtAudience}
                            handleChange={(audience) => updateServerSetting('jwtAudience', audience)}
                        />
                        <NumberSetting
                            settingTitle={t`JWT access token expiry`}
                            settingValue={d(serverSettings.jwtTokenExpiry).minutes.humanize()}
                            value={d(serverSettings.jwtTokenExpiry).minutes.inWholeMinutes}
                            valueUnit={t`Minute`}
                            defaultValue={JWT_ACCESS_TOKEN_EXPIRY.default}
                            minValue={JWT_ACCESS_TOKEN_EXPIRY.min}
                            maxValue={JWT_ACCESS_TOKEN_EXPIRY.max}
                            handleUpdate={(expiry) =>
                                updateServerSetting('jwtTokenExpiry', d(expiry).minutes.toISOString())
                            }
                            showSlider
                        />
                        <NumberSetting
                            settingTitle={t`JWT refresh token expiry`}
                            settingValue={d(serverSettings.jwtRefreshExpiry).days.humanize()}
                            value={d(serverSettings.jwtRefreshExpiry).days.inWholeDays}
                            valueUnit={t`Day`}
                            defaultValue={JWT_REFRESH_TOKEN_EXPIRY.default}
                            minValue={JWT_REFRESH_TOKEN_EXPIRY.min}
                            maxValue={JWT_REFRESH_TOKEN_EXPIRY.max}
                            handleUpdate={(expiry) =>
                                updateServerSetting('jwtRefreshExpiry', d(expiry).days.toISOString())
                            }
                            showSlider
                        />
                    </>
                )}
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-clouadflare-bypass">
                        {t`Cloudflare bypass`}
                    </ListSubheader>
                }
            >
                <ListItem>
                    <ListItemText
                        primary={t`FlareSolverr enabled`}
                        secondary={
                            <Trans>
                                See{' '}
                                <Link
                                    href="https://github.com/FlareSolverr/FlareSolverr?tab=readme-ov-file#installation"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    FlareSolverr
                                </Link>{' '}
                                for information on how to set it up
                            </Trans>
                        }
                    />
                    <Switch
                        edge="end"
                        checked={serverSettings.flareSolverrEnabled}
                        onChange={async (e) => {
                            const enabled = e.target.checked;

                            if (!enabled) {
                                updateServerSetting('flareSolverrEnabled', enabled);
                                return;
                            }

                            try {
                                await Confirmation.show({
                                    title: t`Flaresolverr setup confirmation`,
                                    message: (
                                        <Trans>
                                            Flaresolverr is a{' '}
                                            <u>
                                                <b>separate</b>
                                            </u>
                                            , Suwayomi{' '}
                                            <u>
                                                <b>unrelated</b>
                                            </u>{' '}
                                            program that needs to be manually{' '}
                                            <u>
                                                <b>installed</b>
                                            </u>{' '}
                                            and{' '}
                                            <u>
                                                <b>run</b>
                                            </u>
                                            .<br />
                                            See{' '}
                                            <Link
                                                href="https://github.com/FlareSolverr/FlareSolverr?tab=readme-ov-file#installation"
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                FlareSolverr
                                            </Link>{' '}
                                            for information on how to set it up
                                            <br />
                                            <br />
                                            If it is{' '}
                                            <u>
                                                <b>not</b>
                                            </u>{' '}
                                            properly set up and running, enabling this setting{' '}
                                            <u>
                                                <b>won&apos;t</b>
                                            </u>{' '}
                                            do anything
                                        </Trans>
                                    ),
                                    actions: {
                                        confirm: {
                                            title: t`Understood`,
                                        },
                                    },
                                });

                                updateServerSetting('flareSolverrEnabled', enabled);
                            } catch (_) {
                                // Ignore
                            }
                        }}
                    />
                </ListItem>
                <TextSetting
                    settingName={t`FlareSolverr server url`}
                    dialogDescription={t`The address of the FlareSolverr server`}
                    value={serverSettings.flareSolverrUrl}
                    handleChange={(url) => updateServerSetting('flareSolverrUrl', url)}
                />
                <NumberSetting
                    settingTitle={t`FlareSolverr request timeout`}
                    settingValue={plural(serverSettings.flareSolverrTimeout, {
                        one: '# second',
                        other: '# seconds',
                    })}
                    dialogDescription={t`How much time FlareSolverr has to handle the request`}
                    value={serverSettings.flareSolverrTimeout}
                    defaultValue={60}
                    minValue={20}
                    maxValue={60 * 5}
                    stepSize={1}
                    showSlider
                    valueUnit={t`Second`}
                    handleUpdate={(timeout) => updateServerSetting('flareSolverrTimeout', timeout)}
                />
                <TextSetting
                    settingName={t`FlareSolverr session name`}
                    value={serverSettings.flareSolverrSessionName}
                    handleChange={(sessionName) => updateServerSetting('flareSolverrSessionName', sessionName)}
                />
                <NumberSetting
                    settingTitle={t`FlareSolverr session TTL`}
                    settingValue={plural(serverSettings.flareSolverrSessionTtl, {
                        one: '# minute',
                        other: '# minutes',
                    })}
                    dialogDescription={t`FlareSolverr will automatically rotate expired sessions based on the TTL provided in minutes`}
                    value={serverSettings.flareSolverrSessionTtl}
                    defaultValue={15}
                    minValue={1}
                    maxValue={60}
                    stepSize={1}
                    showSlider
                    valueUnit={t`Minute`}
                    handleUpdate={(sessionTTL) => updateServerSetting('flareSolverrSessionTtl', sessionTTL)}
                />
                <ListItem>
                    <ListItemText
                        primary={t`Response fallback`}
                        secondary={t`Use the FlareSolverr response in case the server runs into a Cloudflare challenge while FlareSolverr does not and is therefore unable to solve the challenge (does not work for images)`}
                    />
                    <Switch
                        edge="end"
                        checked={serverSettings.flareSolverrAsResponseFallback}
                        onChange={(e) => updateServerSetting('flareSolverrAsResponseFallback', e.target.checked)}
                    />
                </ListItem>
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-opds">
                        {t`OPDS`}
                    </ListSubheader>
                }
            >
                <ListItem>
                    <ListItemText
                        primary={t`Binary file size`}
                        secondary={t`Display file sizes in binary (KiB, MiB, GiB) instead of decimal (KB, MB, GB)`}
                    />
                    <Switch
                        edge="end"
                        checked={userSettings.opdsUseBinaryFileSizes}
                        onChange={(e) => updateUserSetting('opdsUseBinaryFileSizes', e.target.checked)}
                    />
                </ListItem>
                <NumberSetting
                    settingTitle={t`Items per page`}
                    settingValue={userSettings.opdsItemsPerPage.toString()}
                    dialogDescription={t`Number of items per page in OPDS feeds (e.g., Library History, Manga Chapters).\nHigher values may affect client performance.`}
                    value={userSettings.opdsItemsPerPage}
                    defaultValue={50}
                    minValue={10}
                    maxValue={5000}
                    stepSize={10}
                    showSlider
                    valueUnit={t`item`}
                    handleUpdate={(value) => updateUserSetting('opdsItemsPerPage', value)}
                />
                <ListItem>
                    <ListItemText
                        primary={t`Enable page read progress`}
                        secondary={t`Track and update your reading progress by page for each chapter during page streaming`}
                    />
                    <Switch
                        edge="end"
                        checked={userSettings.opdsEnablePageReadProgress}
                        onChange={(e) => updateUserSetting('opdsEnablePageReadProgress', e.target.checked)}
                    />
                </ListItem>
                <ListItem>
                    <ListItemText
                        primary={t`Mark chapters as read on download`}
                        secondary={t`Automatically mark chapters as read when you download them.`}
                    />
                    <Switch
                        edge="end"
                        checked={userSettings.opdsMarkAsReadOnDownload}
                        onChange={(e) => updateUserSetting('opdsMarkAsReadOnDownload', e.target.checked)}
                    />
                </ListItem>
                <ListItem>
                    <ListItemText
                        primary={t`Show only unread chapters`}
                        secondary={t`Filter manga feed to display only chapters you haven’t read yet.`}
                    />
                    <Switch
                        edge="end"
                        checked={userSettings.opdsShowOnlyUnreadChapters}
                        onChange={(e) => updateUserSetting('opdsShowOnlyUnreadChapters', e.target.checked)}
                    />
                </ListItem>
                <ListItem>
                    <ListItemText
                        primary={t`Show only downloaded chapters`}
                        secondary={t`Filter manga feed to display only chapters you have downloaded.`}
                    />
                    <Switch
                        edge="end"
                        checked={userSettings.opdsShowOnlyDownloadedChapters}
                        onChange={(e) => updateUserSetting('opdsShowOnlyDownloadedChapters', e.target.checked)}
                    />
                </ListItem>
                <ListItem>
                    <ListItemText
                        primary={t`Skip chapter metadata feed`}
                        secondary={t`When enabled, download and streaming links are provided directly in the chapter list. KoSync strategies are applied, but PROMPT conflicts are ignored (treating local progress as priority)`}
                    />
                    <Switch
                        edge="end"
                        checked={userSettings.opdsSkipChapterMetadataFeed}
                        onChange={(e) => updateUserSetting('opdsSkipChapterMetadataFeed', e.target.checked)}
                    />
                </ListItem>
                <SelectSetting<SortOrder>
                    settingName={t`Chapter sort order`}
                    dialogDescription={t`Choose the order in which chapters are displayed.`}
                    value={userSettings.opdsChapterSortOrder}
                    values={[
                        [
                            SortOrder.Asc,
                            {
                                text: t`Ascending`,
                            },
                        ],
                        [
                            SortOrder.Desc,
                            {
                                text: t`Descending`,
                            },
                        ],
                    ]}
                    handleChange={(value) => updateUserSetting('opdsChapterSortOrder', value)}
                />
                <SelectSetting<CbzMediaType>
                    settingName={t`CBZ MIME-Type`}
                    dialogDescription={t`Controls the MimeType that Suwayomi sends in OPDS entries for CBZ archives. Also affects global CBZ download.\nModern follows recent IANA standard (2017), while LEGACY (deprecated mimetype for .cbz) and COMPATIBLE (deprecated mimetype for all comic archives) might be more compatible with older clients.`}
                    value={userSettings.opdsCbzMimetype}
                    values={[
                        [
                            CbzMediaType.Legacy,
                            {
                                text: t`Legacy`,
                            },
                        ],
                        [
                            CbzMediaType.Modern,
                            {
                                text: t`Modern`,
                            },
                        ],
                        [
                            CbzMediaType.Compatible,
                            {
                                text: t`Compatible`,
                            },
                        ],
                    ]}
                    handleChange={(value) => updateUserSetting('opdsCbzMimetype', value)}
                />
            </List>
            <KoreaderSyncSettings
                settings={userSettings}
                serverAddress={koreaderSyncStatus.serverAddress}
                username={koreaderSyncStatus.username}
                isLoggedIn={koreaderSyncStatus.isLoggedIn}
                updateSetting={updateUserSetting}
            />
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-database">
                        {t`Database`}
                    </ListSubheader>
                }
            >
                <SelectSetting<DatabaseType>
                    settingName={t`Type`}
                    value={serverSettings.databaseType}
                    values={[
                        [
                            DatabaseType.H2,
                            {
                                text: t`H2`,
                            },
                        ],
                        [
                            DatabaseType.Postgresql,
                            {
                                text: t`PostgreSQL`,
                            },
                        ],
                    ]}
                    handleChange={(value) => updateServerSetting('databaseType', value)}
                />
                <TextSetting
                    settingName={t`Database url`}
                    handleChange={(url) => updateServerSetting('databaseUrl', url)}
                    value={serverSettings.databaseUrl}
                    placeholder="postgresql://localhost:5432/suwayomi"
                    disabled={isH2Database}
                />
                <TextSetting
                    settingName={t`Username`}
                    value={serverSettings.databaseUsername}
                    handleChange={(username) => updateServerSetting('databaseUsername', username)}
                    disabled={isH2Database}
                />
                <TextSetting
                    settingName={t`Password`}
                    value={serverSettings.databasePassword}
                    handleChange={(password) => updateServerSetting('databasePassword', password)}
                    disabled={isH2Database}
                    isPassword
                />
                <TextSetting
                    settingName={t`Schema`}
                    value={serverSettings.databaseSchema}
                    handleChange={(schema) => updateServerSetting('databaseSchema', schema)}
                    disabled={isH2Database}
                />
                <ListItem>
                    <ListItemText
                        primary={t`Hikari connection pool`}
                        secondary={t`Improves performance, but may cause issues for some installations where data cannot be read from the database`}
                    />
                    <Switch
                        edge="end"
                        checked={serverSettings.useHikariConnectionPool}
                        onChange={(e) => updateServerSetting('useHikariConnectionPool', e.target.checked)}
                    />
                </ListItem>
                <NumberSetting
                    settingTitle={t`Hikari max pool size`}
                    settingValue={serverSettings.hikariMaxPoolSize.toString()}
                    dialogDescription={
                        <Trans>
                            The maximum number of actual connections to the database; see{' '}
                            <Link
                                href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing"
                                target="_blank"
                                rel="noreferrer"
                            >
                                HikariCP: About-Pool-Sizing
                            </Link>
                        </Trans>
                    }
                    value={serverSettings.hikariMaxPoolSize}
                    defaultValue={6}
                    minValue={1}
                    valueUnit={t`Connection`}
                    handleUpdate={(value) => updateServerSetting('hikariMaxPoolSize', value)}
                    disabled={!serverSettings.useHikariConnectionPool}
                />
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-webview">
                        {t`WebView`}
                    </ListSubheader>
                }
            >
                <ListItem>
                    <ListItemText primary={t`WebView`} secondary={t`Enable the WebView via CEF (Chromium)`} />
                    <Switch
                        edge="end"
                        checked={serverSettings.kcefEnabled}
                        onChange={(e) => updateServerSetting('kcefEnabled', e.target.checked)}
                    />
                </ListItem>
                <ListItemButton
                    onClick={() =>
                        clearWebViewCookiesCache[0]()
                            .then(() => Notifications.success(t`Cleared WebView cookies and cache`))
                            .catch((e) =>
                                Notifications.error(t`Could not clear WebView cookies and cache`, getErrorMessage(e)),
                            )
                    }
                    disabled={clearWebViewCookiesCache[1].loading}
                >
                    <ListItemText primary={t`Clear cookies and cache`} />
                </ListItemButton>
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-sync">
                        {t`Sync`}
                    </ListSubheader>
                }
            >
                <ListItemButton
                    disabled={isSyncing}
                    onClick={() =>
                        requestManager
                            .startSync()
                            .response.then((response) => {
                                const startResult = response.data?.startSync.result;

                                Notifications.show(t(SYNC_START_RESULT_TRANSLATION[startResult!]), {
                                    variant: startResult === StartSyncResult.Success ? 'success' : 'error',
                                });
                            })
                            .catch((e) => Notifications.error(t`Could not start sync`, getErrorMessage(e)))
                    }
                >
                    <ListItemText
                        primary={isSyncing ? t`Sync status` : t`Start sync`}
                        secondary={
                            <>
                                {syncDate && t`Last sync: ${syncDate}`}{' '}
                                {syncState && t`— State: ${t(SYNC_STATE_TRANSLATION[syncState])}`}
                                {!!syncStatus?.errorMessage && `\nError: ${syncStatus.errorMessage}`}
                            </>
                        }
                    />
                </ListItemButton>
                <ListItemButton
                    onClick={async () => {
                        try {
                            const flags = await AwaitableComponent.show(BackupFlagInclusionDialog, {
                                title: t`Sync data`,
                                flags: convertSyncDataToBackupFlags(userSettings),
                                hiddenFlags: SYNC_SETTINGS_HIDDEN_BACKUP_FLAGS,
                            });

                            await updateUserSettings(convertBackupFlagsToSyncData(flags));
                        } catch (e) {
                            // Ignore
                        }
                    }}
                >
                    <ListItemText
                        primary={t`Sync data`}
                        secondary={
                            <>
                                <span>{t`Include: ${includedSyncDataText}`}</span>
                                <span>{t`Exclude: ${excludedSyncDataText}`}</span>
                            </>
                        }
                        slotProps={{
                            secondary: { sx: { display: 'flex', flexDirection: 'column' } },
                        }}
                    />
                </ListItemButton>
                <SelectSetting
                    settingName={t`Sync interval`}
                    value={
                        isCustomSyncInterval
                            ? SYNC_INTERVAL_CUSTOM_VALUE
                            : d(userSettings.syncInterval).minutes.asWholeMinutes.toISOString()
                    }
                    values={
                        isCustomSyncInterval ? SYNC_INTERVAL_SELECT_VALUES_WITH_CUSTOM : SYNC_INTERVAL_SELECT_VALUES
                    }
                    handleChange={(syncInterval) => updateUserSetting('syncInterval', syncInterval)}
                />
                <List
                    subheader={
                        <ListSubheader component="div" id="server-settings-sync-syncyomi">
                            {t`SyncYomi`}
                        </ListSubheader>
                    }
                >
                    <ListItem>
                        <ListItemText primary={t`SyncYomi enabled`} />
                        <Switch
                            edge="end"
                            checked={userSettings.syncYomiEnabled}
                            onChange={(e) => updateUserSetting('syncYomiEnabled', e.target.checked)}
                        />
                    </ListItem>
                    <TextSetting
                        settingName={t`SyncYomi host`}
                        value={userSettings.syncYomiHost}
                        handleChange={(host) => updateUserSetting('syncYomiHost', host)}
                    />
                    <TextSetting
                        settingName={t`SyncYomi API key`}
                        value={userSettings.syncYomiApiKey}
                        handleChange={(apiKey) => updateUserSetting('syncYomiApiKey', apiKey)}
                        isPassword
                    />
                </List>
            </List>
            <List
                subheader={
                    <ListSubheader component="div" id="server-settings-misc">
                        {t`Misc`}
                    </ListSubheader>
                }
            >
                <ListItem>
                    <ListItemText primary={t`Enable debug logs`} />
                    <Switch
                        edge="end"
                        checked={serverSettings.debugLogsEnabled}
                        onChange={(e) => updateServerSetting('debugLogsEnabled', e.target.checked)}
                    />
                </ListItem>
                <ListItem>
                    <ListItemText
                        primary={t`Show icon in system tray`}
                        secondary={t`This icon will be shown on the system that is running the server`}
                    />
                    <Switch
                        edge="end"
                        checked={serverSettings.systemTrayEnabled}
                        onChange={(e) => updateServerSetting('systemTrayEnabled', e.target.checked)}
                    />
                </ListItem>
                <NumberSetting
                    settingTitle={t`Log file cleanup`}
                    settingValue={getLogFilesCleanupDisplayValue(serverSettings.maxLogFiles)}
                    value={serverSettings.maxLogFiles}
                    valueUnit={t`Day`}
                    handleUpdate={(maxFiles) => updateServerSetting('maxLogFiles', maxFiles)}
                />
                <TextSetting
                    settingName={t`Maximum log file size`}
                    value={serverSettings.maxLogFileSize}
                    dialogDescription={t`Example for possible values: 1 (bytes), 1KB (kilobytes), 1MB (megabytes), 1GB (gigabytes)`}
                    validate={(value) => !!value.match(/^[0-9]+(|kb|KB|mb|MB|gb|GB)$/g)}
                    handleChange={(maxLogFileSize) => updateServerSetting('maxLogFileSize', maxLogFileSize)}
                />
                <TextSetting
                    settingName={t`Maximum size of all log files`}
                    value={serverSettings.maxLogFolderSize}
                    dialogDescription={t`Example for possible values: 1 (bytes), 1KB (kilobytes), 1MB (megabytes), 1GB (gigabytes)`}
                    validate={(value) => !!value.match(/^[0-9]+(|kb|KB|mb|MB|gb|GB)$/g)}
                    handleChange={(maxLogFolderSize) => updateServerSetting('maxLogFolderSize', maxLogFolderSize)}
                />
            </List>
        </List>
    );
};
