/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useEffect, useState } from 'react';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { StringParam, useQueryParam } from 'use-query-params';
import { useLingui } from '@lingui/react/macro';
import { PasswordTextField } from '@/base/components/inputs/PasswordTextField.tsx';
import { requestManager } from '@/lib/requests/RequestManager.ts';
import { getErrorMessage } from '@/lib/HelperFunctions.ts';
import { AuthManager } from '@/features/authentication/AuthManager.ts';
import {
    autoStartOidcLogin,
    clearOidcError,
    getOidcEndpoint,
    hasOidcError,
} from '@/features/authentication/OidcLogin.ts';
import { AppRoutes } from '@/base/AppRoute.constants.ts';
import { useNavBarContext } from '@/features/navigation-bar/NavbarContext.tsx';
import { SearchParam } from '@/base/Base.types.ts';
import { SplashScreen } from '@/features/authentication/components/SplashScreen.tsx';
import { ServerAddressSetting } from '@/features/settings/components/ServerAddressSetting.tsx';
import { Notifications } from '@/base/notification/Notifications.ts';

export const LoginPage = ({ redirect = true }: { redirect?: boolean }) => {
    const theme = useTheme();
    const { t } = useLingui();
    const { setOverride } = useNavBarContext();
    const navigate = useNavigate();
    const isAuthenticated = AuthManager.useIsAuthenticated();

    const [redirectTarget] = useQueryParam(SearchParam.REDIRECT, StringParam);
    const [loginUser, { loading: isLoading }] = requestManager.useLoginUser();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [serverAddress] = requestManager.useBaseUrl();
    const endpoint = getOidcEndpoint();
    const [oidcCapability, setOidcCapability] = useState<{
        endpoint: string;
        mode: 'disabled' | 'optional' | 'required';
    }>();
    const oidcMode = endpoint && oidcCapability?.endpoint === endpoint ? oidcCapability.mode : undefined;
    const showPassword = !endpoint || oidcMode === 'disabled' || oidcMode === 'optional';

    useEffect(() => {
        setOidcCapability(undefined);
        if (!endpoint || isAuthenticated) {
            return;
        }

        const controller = new AbortController();
        const timeout = window.setTimeout(() => {
            controller.abort();
            setOidcCapability({ endpoint, mode: 'disabled' });
        }, 5000);
        fetch(endpoint, { signal: controller.signal, redirect: 'error', cache: 'no-store' })
            .then((response) => (response.ok ? response.json() : null))
            .catch(() => null) // Older servers may return HTML instead of a capability response.
            .then((data) => {
                if (!controller.signal.aborted) {
                    let mode: NonNullable<typeof oidcCapability>['mode'] = 'disabled';
                    if (data?.enabled === true) {
                        mode = data.required === true ? 'required' : 'optional';
                    }
                    setOidcCapability({ endpoint, mode });
                }
            })
            .finally(() => window.clearTimeout(timeout));

        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [endpoint, serverAddress, isAuthenticated]);

    useEffect(() => {
        if (!isAuthenticated && endpoint && oidcMode === 'required') {
            autoStartOidcLogin(endpoint);
        }
    }, [endpoint, isAuthenticated, oidcMode]);

    const doLogin = async () => {
        try {
            const { data } = await loginUser({ variables: { username, password } });

            if (data) {
                AuthManager.setTokens(data.login.accessToken, data.login.refreshToken);
                clearOidcError();
                requestManager.processQueues();
                if (redirect) {
                    navigate(redirectTarget ?? AppRoutes.root.path);
                }
            }
        } catch (e) {
            Notifications.error(t`Could not log in to Suwayomi`, getErrorMessage(e));
        }
    };

    useEffect(() => {
        setOverride({ status: true, value: null });

        return () => setOverride({ status: false, value: null });
    }, []);

    if (isAuthenticated) {
        return <Navigate to={AppRoutes.root.path} replace />;
    }

    return (
        <Stack
            sx={{
                [theme.breakpoints.up('lg')]: {
                    flexDirection: 'row',
                },
            }}
        >
            <SplashScreen
                slots={{
                    stackProps: {
                        sx: {
                            position: 'unset',
                            minWidth: 'auto',
                            minHeight: '50dvh',
                            flexBasis: '60%',
                            p: 4,
                            [theme.breakpoints.up('lg')]: {
                                minHeight: '0dvh',
                                height: '100dvh',
                            },
                        },
                    },
                    serverAddressProps: {
                        sx: {
                            display: 'none',
                        },
                    },
                }}
            />
            <Stack
                sx={{
                    position: 'relative',
                    minHeight: '50dvh',
                    flexBasis: '40%',
                    p: 4,
                    justifyContent: 'center',
                    alignItems: 'center',
                    [theme.breakpoints.up('lg')]: {
                        minHeight: '0dvh',
                        height: '100dvh',
                    },
                }}
            >
                <Stack sx={{ maxWidth: 300, gap: 2 }}>
                    {showPassword && (
                        <>
                            <Stack>
                                <TextField
                                    autoFocus
                                    margin="dense"
                                    id="username"
                                    name="username"
                                    label={t`Username`}
                                    type="text"
                                    fullWidth
                                    variant="standard"
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                                <PasswordTextField
                                    margin="dense"
                                    fullWidth
                                    variant="standard"
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </Stack>
                            <Button
                                disabled={isLoading || (!username && !password)}
                                variant="contained"
                                onClick={doLogin}
                            >
                                {t`Log in`}
                            </Button>
                        </>
                    )}
                    {hasOidcError() && <Alert severity="error">{t`Could not log in to Suwayomi`}</Alert>}
                    {endpoint && (oidcMode === 'optional' || oidcMode === 'required') && (
                        <Button
                            disabled={isLoading}
                            variant="outlined"
                            onClick={() => window.location.assign(`${endpoint}/start`)}
                        >
                            {t`Log in with OpenID Connect`}
                        </Button>
                    )}
                    <Stack sx={{ position: 'absolute', left: 0, bottom: 0 }}>
                        <ServerAddressSetting />
                    </Stack>
                </Stack>
            </Stack>
        </Stack>
    );
};
