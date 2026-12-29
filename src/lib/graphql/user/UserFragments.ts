/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import gql from 'graphql-tag';

export const USER_SETTINGS = gql`
    fragment USER_SETTINGS on UserSettingsType {
        # downloader
        autoDownloadNewChapters
        excludeEntryWithUnreadChapters
        autoDownloadNewChaptersLimit
        autoDownloadIgnoreReUploads
        serveConversions {
            mimeType
            target
            compressionLevel
            headers {
                name
                value
            }
            callTimeout
            connectTimeout
        }

        # updater
        excludeUnreadChapters
        excludeNotStarted
        excludeCompleted
        updateMangas
        markDuplicateReadChaptersAsRead

        # OPDS
        opdsUseBinaryFileSizes
        opdsItemsPerPage
        opdsEnablePageReadProgress
        opdsMarkAsReadOnDownload
        opdsShowOnlyUnreadChapters
        opdsShowOnlyDownloadedChapters
        opdsChapterSortOrder
        opdsCbzMimetype
        opdsSkipChapterMetadataFeed

        # KOReader sync
        koreaderSyncChecksumMethod
        koreaderSyncStrategyBackward
        koreaderSyncStrategyForward
        koreaderSyncPercentageTolerance

        # Sync
        syncDataCategories
        syncDataChapters
        syncDataHistory
        syncDataManga
        syncDataTracking
        syncInterval
        syncYomiApiKey
        syncYomiEnabled
        syncYomiHost
    }
`;
