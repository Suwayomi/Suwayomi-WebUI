/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import type { MetadataDownloadSettings } from '@/features/downloads/Downloads.types.ts';
import type { MetadataLibrarySettings } from '@/features/library/Library.types.ts';
import type { MetadataClientSettings } from '@/features/device/Device.types.ts';
import type { MetadataMigrationSettings } from '@/features/migration/Migration.types.ts';
import type { MetadataBrowseSettings } from '@/features/browse/Browse.types.ts';
import type { MetadataTrackingSettings } from '@/features/tracker/Tracker.types.ts';
import type { MetadataUpdateSettings } from '@/features/app-updates/AppUpdateChecker.types.ts';
import type { MetadataThemeSettings } from '@/features/theme/AppTheme.types.ts';
import type {
    Maybe,
    SettingsDownloadConversion,
    SettingsDownloadConversionHeader,
} from '@/lib/graphql/generated/graphql-base.types.ts';
import type { MetadataHistorySettings } from '@/features/history/History.types.ts';
import type { GetServerSettingsQuery, GetUserSettingsQuery } from '@/lib/graphql/generated/graphql.ts';

export type MetadataServerSettingKeys = keyof MetadataServerSettings;

export type SearchMetadataKeys = keyof ISearchSettings;

export type MetadataServerSettings = MetadataDownloadSettings &
    MetadataLibrarySettings &
    MetadataClientSettings &
    MetadataMigrationSettings &
    MetadataBrowseSettings &
    MetadataTrackingSettings &
    MetadataUpdateSettings &
    MetadataThemeSettings &
    MetadataHistorySettings;

export interface ISearchSettings {
    ignoreFilters: boolean;
    fuzzySearch: boolean;
}

export type ServerSettings = Omit<GetServerSettingsQuery['settings'], '__typename'>;

export type UserSettings = Omit<GetUserSettingsQuery['userSettings'], '__typename'>;

export type WebUISettingsType = Pick<
    ServerSettings,
    | 'webUIFlavor'
    | 'initialOpenInBrowserEnabled'
    | 'webUIInterface'
    | 'electronPath'
    | 'webUIChannel'
    | 'webUIUpdateCheckInterval'
>;

export type GlobalUpdateSkipEntriesSettings = Pick<
    UserSettings,
    'excludeUnreadChapters' | 'excludeNotStarted' | 'excludeCompleted'
>;

export type LibrarySettingsType = Pick<UserSettings, 'updateMangas' | 'markDuplicateReadChaptersAsRead'>;

export enum ImageProcessingTargetMode {
    DISABLED = 'disabled',
    IMAGE = 'image',
    URL = 'url',
}

export enum ImageProcessingType {
    DOWNLOAD = 'download',
    SERVE = 'serve',
}

export type TSettingsDownloadConversionKeyValueItem = SettingsDownloadConversionHeader & {
    /**
     * The conversion object does not have a stable key, which causes issues when editing the settings
     */
    id: number;
};

export type TSettingsDownloadConversion = Omit<SettingsDownloadConversion, 'headers'> & {
    /**
     * The conversion object does not have a stable key, which causes issues when editing the settings
     */
    id: number;
    mode: ImageProcessingTargetMode;
    headers?: Maybe<TSettingsDownloadConversionKeyValueItem[]>;
    searchParams?: Maybe<TSettingsDownloadConversionKeyValueItem[]>;
};
