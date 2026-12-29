/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import List from '@mui/material/List';
import { ListSubheader } from '@/base/components/lists/ListSubheader.tsx';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Switch from '@mui/material/Switch';
import { useLingui } from '@lingui/react/macro';
import type { CategoriesInclusionSettingProps } from '@/features/category/components/CategoriesInclusionSetting.tsx';
import { CategoriesInclusionSetting } from '@/features/category/components/CategoriesInclusionSetting.tsx';
import { GlobalUpdateSettingsEntries } from '@/features/settings/components/globalUpdate/GlobalUpdateSettingsEntries.tsx';
import { GlobalUpdateSettingsInterval } from '@/features/settings/components/globalUpdate/GlobalUpdateSettingsInterval.tsx';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { getErrorMessage } from '@/lib/HelperFunctions.ts';
import type { LibrarySettingsType, ServerSettings, UserSettings } from '@/features/settings/Settings.types.ts';
import { Notifications } from '@/base/notification/Notifications.ts';

export const GlobalUpdateSettings = ({
    serverSettings: { globalUpdateInterval },
    userSettings: { updateMangas, markDuplicateReadChaptersAsRead },
    userSettings,
    categories,
}: {
    serverSettings: ServerSettings;
    userSettings: UserSettings;
    categories: CategoriesInclusionSettingProps['categories'];
}) => {
    const { t } = useLingui();

    const [mutateSettings] = requestManager.useUpdateUserSettings();

    const updateSetting = async <Setting extends keyof LibrarySettingsType>(
        setting: Setting,
        value: LibrarySettingsType[Setting],
    ) => {
        try {
            await mutateSettings({ variables: { input: { userSettings: { [setting]: value } } } });
        } catch (e) {
            Notifications.error(t`Failed to save changes`, getErrorMessage(e));
        }
    };

    return (
        <List
            subheader={
                <ListSubheader component="div" id="global-update-settings">
                    {t`Global update`}
                </ListSubheader>
            }
        >
            <GlobalUpdateSettingsInterval globalUpdateInterval={globalUpdateInterval} />
            <GlobalUpdateSettingsEntries userSettings={userSettings} />
            <CategoriesInclusionSetting
                categories={categories}
                includeField="includeInUpdate"
                dialogText={t`Entries in excluded categories will not be updated even if they are also in included categories`}
            />
            <ListItem>
                <ListItemText
                    primary={t`Automatically refresh metadata`}
                    secondary={t`Check for new cover and details when updating library`}
                />
                <Switch
                    edge="end"
                    checked={updateMangas}
                    onChange={(e) => updateSetting('updateMangas', e.target.checked)}
                />
            </ListItem>
            <ListItem>
                <ListItemText
                    primary={t`Mark duplicate read chapters as read`}
                    secondary={t`After fetching chapters, mark a chapter as read if a chapter with the same number was already read, e.g. from another scanlator`}
                />
                <Switch
                    edge="end"
                    checked={markDuplicateReadChaptersAsRead}
                    onChange={(e) => updateSetting('markDuplicateReadChaptersAsRead', e.target.checked)}
                />
            </ListItem>
        </List>
    );
};
