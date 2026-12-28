/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { BaseClient } from '@/lib/requests/client/BaseClient.ts';
import { AuthManager } from '@/features/authentication/AuthManager.ts';
import type { AbortableApolloMutationResponse } from '@/lib/requests/RequestManager.ts';
import type { RefreshAccessTokenMutation } from '@/lib/graphql/generated/graphql.ts';
import type { RequestAppContext } from '@/lib/requests/Client.types.ts';
import merge from 'lodash/fp/merge';
import { extractSignalAbortReason } from '@/lib/HelperFunctions.ts';

type Config = RequestInit & RequestAppContext;

export enum HttpMethod {
    GET = 'GET',
    POST = 'POST',
    PATCH = 'PATCH',
    DELETE = 'DELETE',
}

export interface IRestClient {
    get(url: string): Promise<Response>;
    delete(url: string): Promise<Response>;
    post(url: string, data?: any): Promise<Response>;
    put(url: string, data?: any): Promise<Response>;
    patch(url: string, data?: any): Promise<Response>;
}

export class RestClient
    extends BaseClient<typeof fetch, Config, (url: string, data: any) => Promise<Response>>
    implements IRestClient
{
    protected client!: typeof fetch;

    private config = {
        credentials: 'same-origin',
        suwayomi: {
            timeout: BaseClient.TIMEOUT,
        },
    } satisfies Config;

    public readonly fetcher = async (
        url: string,
        {
            data,
            httpMethod = HttpMethod.GET,
            config,
            checkResponseIsJson = true,
        }: {
            data?: any;
            httpMethod?: HttpMethod;
            config?: Config;
            checkResponseIsJson?: boolean;
        } = {},
    ): Promise<Response> =>
        this.enqueueRequest(async () => {
            if (AuthManager.shouldRefreshAccessToken()) {
                await BaseClient.refreshAccessToken(this.handleRefreshToken);
            }

            const isBlobOrData = url.startsWith('blob:') || url.startsWith('data:');
            const addBaseUrl = !isBlobOrData && !url.startsWith('http');

            const updatedUrl = addBaseUrl ? `${this.getBaseUrl()}${url}` : url;
            const isAuthRequired = AuthManager.isAuthRequired();
            const accessToken = AuthManager.getAccessToken();

            await this.awaitRateLimit(updatedUrl);

            const timeoutSignal = AbortSignal.timeout(config?.suwayomi?.timeout ?? this.config.suwayomi?.timeout);
            const signal = config?.signal ? AbortSignal.any([config.signal, timeoutSignal]) : timeoutSignal;

            let result: Response;

            const baseConfig = {
                ...this.config,
                ...config,
                method: httpMethod,
                headers: {
                    ...(isAuthRequired && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
                    ...config?.headers,
                },
                signal,
            };

            try {
                switch (httpMethod) {
                    case HttpMethod.GET:
                        result = await this.client(updatedUrl, baseConfig);
                        break;
                    case HttpMethod.POST:
                    case HttpMethod.PATCH:
                    case HttpMethod.DELETE:
                        result = await this.client(updatedUrl, {
                            ...baseConfig,
                            body: JSON.stringify(data),
                        });
                        break;
                    default:
                        throw new Error(`Unexpected HttpMethod "${httpMethod}"`);
                }
            } catch (e) {
                if (signal.aborted) {
                    throw Error(extractSignalAbortReason(signal));
                }

                throw e;
            }

            if (result.status === 401) {
                await BaseClient.refreshAccessToken(this.handleRefreshToken);
                return this.fetcher(url, { data, httpMethod, config, checkResponseIsJson });
            }

            if (result.status === 429) {
                this.addRateLimit(updatedUrl, result.headers.get('Retry-After'));
                return this.fetcher(url, { data, httpMethod, config, checkResponseIsJson });
            }

            if (result.status !== 200) {
                throw new Error(`status ${result.status}: ${result.statusText}`);
            }

            if (checkResponseIsJson && result.headers.get('content-type') !== 'application/json') {
                throw new Error('Response is not json');
            }

            return result;
        });

    constructor(
        handleRefreshToken: (refreshToken: string) => AbortableApolloMutationResponse<RefreshAccessTokenMutation>,
    ) {
        super(handleRefreshToken);

        this.createClient();
    }

    private createClient(): void {
        this.client = fetch.bind(window);
    }

    public updateConfig(config: Config): void {
        this.config = merge(this.config, config);
    }

    public getClient(): typeof fetch {
        return this.client;
    }

    get get() {
        return (url: string) => this.fetcher(url);
    }

    get post() {
        return (url: string, data?: any) => this.fetcher(url, { data, httpMethod: HttpMethod.POST });
    }

    get put() {
        return (url: string, data?: any) => this.fetcher(url, { data, httpMethod: HttpMethod.POST });
    }

    get patch() {
        return (url: string, data?: any) => this.fetcher(url, { data, httpMethod: HttpMethod.PATCH });
    }

    get delete() {
        return (url: string) => this.fetcher(url, { httpMethod: HttpMethod.DELETE });
    }
}
