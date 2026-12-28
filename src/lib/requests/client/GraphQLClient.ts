/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { ErrorLink } from '@apollo/client/link/error';
import { SetContextLink } from '@apollo/client/link/context';
import type { ErrorLike, Observable } from '@apollo/client';
import { ApolloClient, ApolloLink, CombinedGraphQLErrors, InMemoryCache, ServerError } from '@apollo/client';
import { filter, firstValueFrom, from, map, switchMap, throwError } from 'rxjs';
import UploadHttpLink from 'apollo-upload-client/UploadHttpLink.mjs';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import type { Client } from 'graphql-ws';
import { createClient } from 'graphql-ws';
import { getMainDefinition } from '@apollo/client/utilities';
import { RemoveTypenameFromVariablesLink } from '@apollo/client/link/remove-typename';
import { d } from 'koration';
import { useId } from '@mantine/hooks';
import { useEffect } from 'react';
import type { GraphQLFormattedError } from 'graphql';
import { BaseClient } from '@/lib/requests/client/BaseClient.ts';
import type { TypedTypePolicies } from '@/lib/graphql/generated/apollo-helpers.ts';
import { AuthManager } from '@/features/authentication/AuthManager.ts';
import type { RefreshAccessTokenMutation } from '@/lib/graphql/generated/graphql.ts';
import type { AbortableApolloMutationResponse } from '@/lib/requests/RequestManager.ts';
import type { ChapterNodeList } from '@/lib/graphql/generated/graphql-base.types.ts';
import { extractSignalAbortReason, getUniqueId } from '@/lib/HelperFunctions.ts';
import { AppInitializer } from '@/base/AppInitializer.ts';

const typePolicies: TypedTypePolicies = {
    MangaType: {
        fields: {
            trackRecords: {
                merge(existing, incoming) {
                    const nodes = incoming.nodes ?? existing?.nodes;

                    return {
                        ...existing,
                        ...incoming,
                        totalCount: nodes?.length ?? existing?.totalCount ?? incoming.totalCount,
                        nodes,
                    };
                },
            },
        },
    },
    GlobalMetaType: { keyFields: ['key'] },
    MangaMetaType: { keyFields: ['mangaId', 'key'] },
    ChapterMetaType: { keyFields: ['chapterId', 'key'] },
    CategoryMetaType: { keyFields: ['categoryId', 'key'] },
    SourceMetaType: { keyFields: ['sourceId', 'key'] },
    ExtensionType: { keyFields: ['pkgName'] },
    ExtensionStoreType: { keyFields: ['indexUrl'] },
    AboutServerPayload: { keyFields: [] },
    AboutWebUI: { keyFields: [] },
    WebUIUpdateInfo: { keyFields: [] },
    WebUIUpdateCheck: { keyFields: [] },
    SettingsType: { keyFields: [] },
    UserSettingsType: { keyFields: [] },
    DownloadStatus: {
        keyFields: [],
        fields: {
            queue: {
                merge(_existing, incoming) {
                    return incoming;
                },
            },
        },
    },
    DownloadType: { keyFields: ['chapter'] },
    CategoryUpdateType: { keyFields: ['category'] },
    MangaUpdateType: { keyFields: ['manga'] },
    UpdaterJobsInfoType: { keyFields: [] },
    WebUIUpdateStatus: { keyFields: [] },
    UpdateStatus: { keyFields: [] },
    KoSyncStatusPayload: { keyFields: [] },
    SyncStatus: { keyFields: [] },
    Query: {
        fields: {
            manga(_, { args, toReference }) {
                return toReference({
                    __typename: 'MangaType',
                    id: args?.id,
                });
            },
            chapter(_, { args, toReference }) {
                return toReference({
                    __typename: 'ChapterType',
                    id: args?.id,
                });
            },
            category(_, { args, toReference }) {
                return toReference({
                    __typename: 'CategoryType',
                    id: args?.id,
                });
            },
            source(_, { args, toReference }) {
                return toReference({
                    __typename: 'SourceType',
                    id: args?.id,
                });
            },
            extension(_, { args, toReference }) {
                return toReference({
                    __typename: 'ExtensionType',
                    pkgName: args?.pkgName,
                });
            },
            extensionStore(_, { args, toReference }) {
                return toReference({
                    __typename: 'ExtensionStoreType',
                    indexUrl: args?.indexUrl,
                });
            },
            meta(_, { args, toReference }) {
                return toReference({
                    __typename: 'GlobalMetaType',
                    key: args?.key,
                });
            },
            downloadStatus: {
                read(_, { toReference }) {
                    return toReference({
                        __typename: 'DownloadStatus',
                        key: {},
                    });
                },
                merge(_, incoming) {
                    return incoming;
                },
            },
            getWebUIUpdateStatus(_, { toReference }) {
                return toReference({
                    __typename: 'WebUIUpdateStatus',
                    key: {},
                });
            },
            updateStatus(_, { toReference }) {
                return toReference({ __typename: 'UpdateStatus', key: {} });
            },
            lastSyncStatus(_, { toReference }) {
                return toReference({ __typename: 'SyncStatus', key: {} });
            },
            tracker(_, { toReference }) {
                return toReference({ __typename: 'TrackerType', key: {} });
            },
            trackRecord(_, { toReference }) {
                return toReference({ __typename: 'TrackRecordType', key: {} });
            },
            mangas: {
                keyArgs: ['condition', 'filter', 'orderBy', 'orderByType', 'order'],
                merge(existing, incoming, { mergeObjects }) {
                    return mergeObjects(existing, incoming);
                },
            },
            chapters: {
                keyArgs: ['condition', 'filter', 'orderBy', 'orderByType', 'order'],
                merge(existing, incoming) {
                    if (existing == null) {
                        return incoming;
                    }

                    const isReFetch = !incoming.pageInfo.hasPreviousPage;
                    const hasLessItems = existing.nodes.length > incoming.nodes.length;

                    const useIncomingResponse = isReFetch && !hasLessItems;
                    if (useIncomingResponse) {
                        return incoming;
                    }

                    const replaceExistingItems = isReFetch && hasLessItems;
                    if (replaceExistingItems) {
                        const existingWithReplacedIncoming: ChapterNodeList = {
                            ...existing,
                            pageInfo: {
                                ...existing.pageInfo,
                                startCursor: incoming.pageInfo.startCursor,
                            },
                            nodes: [...incoming.nodes, ...existing.nodes.slice(incoming.nodes.length)],
                        };

                        return existingWithReplacedIncoming;
                    }

                    const existingWithAppendedIncoming: ChapterNodeList = {
                        ...existing,
                        pageInfo: {
                            ...existing.pageInfo,
                            endCursor: incoming.pageInfo.endCursor,
                            hasNextPage: incoming.pageInfo.hasNextPage,
                        },
                        nodes: [...existing.nodes, ...incoming.nodes],
                    };

                    return existingWithAppendedIncoming;
                },
            },
            settings: {
                merge(existing, incoming) {
                    return {
                        ...(existing ?? {}),
                        ...(incoming ?? {}),
                    };
                },
            },
            userSettings: {
                merge(existing, incoming) {
                    return {
                        ...(existing ?? {}),
                        ...(incoming ?? {}),
                    };
                },
            },
        },
    },
};

export class GraphQLClient extends BaseClient<ApolloClient, ApolloClient.Options, null> {
    readonly fetcher = null;

    public client!: ApolloClient;

    private wsClient!: Client;

    private wsClientAliveCheckInterval: NodeJS.Timeout | undefined = undefined;

    private activeConnectionSubscriptions = new Map<string, () => void>();

    constructor(
        handleRefreshToken: (refreshToken: string) => AbortableApolloMutationResponse<RefreshAccessTokenMutation>,
    ) {
        super(handleRefreshToken);

        this.createClient();
    }

    public override getBaseUrl(): string {
        return `${super.getBaseUrl()}/api/graphql`;
    }

    override reset(): void {
        super.reset();

        this.client.clearStore();
        this.client.stop();

        this.resetWsClient(false);
        this.createClient();
    }

    private resetWsClient(recreateClient: boolean): void {
        const dispose = this.wsClient.dispose();

        const create = () => {
            if (!recreateClient) {
                return;
            }

            this.createWSClient(false);
            this.client.setLink(this.createLink());

            this.wsClient.on('opened', () => this.restartAllSubscriptions());
        };

        if (dispose instanceof Promise) {
            dispose.then(() => create());
            return;
        }

        create();
    }

    private restartAllSubscriptions(): void {
        this.activeConnectionSubscriptions.forEach((callback) => callback());
    }

    protected override shouldQueueRequest(operationName: string | undefined): boolean {
        const authOperations = ['GET_ABOUT', 'USER_LOGIN', 'REFRESH_ACCESS_TOKEN'];
        if (authOperations.includes(operationName!)) {
            return false;
        }

        return super.shouldQueueRequest();
    }

    private refreshAccessToken(): Observable<RefreshAccessTokenMutation> {
        return from(BaseClient.refreshAccessToken(this.handleRefreshToken)).pipe(
            filter(Boolean),
            map((result) => {
                this.restartAllSubscriptions();
                return result;
            }),
        );
    }

    private createAuthGuardLink() {
        return new ApolloLink((operation, forward) => {
            const { operationName } = operation;

            if (AuthManager.shouldRefreshAccessToken()) {
                return this.refreshAccessToken().pipe(switchMap(() => forward(operation)));
            }

            if (this.shouldQueueRequest(operationName)) {
                return from(this.enqueueRequest(() => firstValueFrom(forward(operation)), operationName));
            }

            return forward(operation);
        });
    }

    protected override getOriginFromUrl(operation: string): string {
        return operation;
    }

    private getRateLimitOrigin(operation: ApolloLink.Operation): string {
        return `${operation.operationName}::${JSON.stringify(operation.variables)}`;
    }

    private isRateLimitError(error: ErrorLike): boolean {
        if (CombinedGraphQLErrors.is(error)) {
            return error.errors.some(
                (gqlError) =>
                    gqlError.message.toLowerCase().includes('http 429') ||
                    gqlError.message.toLowerCase().includes('http error 429') ||
                    gqlError.message.toLowerCase().includes('too many requests'),
            );
        }

        if (ServerError.is(error)) {
            return error.statusCode === 429;
        }

        return false;
    }

    private isAuthError(errors: readonly GraphQLFormattedError[]): boolean {
        return errors.some((graphQLError) =>
            graphQLError.message.includes('suwayomi.tachidesk.server.user.UnauthorizedException'),
        );
    }

    private createErrorLink() {
        return new ErrorLink(({ error, operation, forward }) => {
            if (this.isRateLimitError(error)) {
                this.addRateLimit(
                    this.getRateLimitOrigin(operation),
                    operation.getContext()?.headers?.get?.('Retry-After'),
                );

                return from(this.awaitRateLimit(this.getRateLimitOrigin(operation))).pipe(
                    switchMap(() => forward(operation)),
                );
            }

            if (!CombinedGraphQLErrors.is(error)) {
                const signal = operation.getContext().fetchOptions?.signal;

                if (signal?.aborted) {
                    return throwError(() => extractSignalAbortReason(signal) ?? error);
                }

                return undefined;
            }

            if (!this.isAuthError(error.errors)) {
                return undefined;
            }

            return this.refreshAccessToken().pipe(switchMap(() => forward(operation)));
        });
    }

    private createAuthLink() {
        return new SetContextLink(({ headers }) => {
            const isAuthRequired = AuthManager.isAuthRequired();
            const accessToken = AuthManager.getAccessToken();

            return {
                credentials: 'same-origin',
                headers: {
                    ...headers,
                    ...(isAuthRequired && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
                },
            };
        });
    }

    private createUploadLink() {
        return new UploadHttpLink({ uri: () => this.getBaseUrl() });
    }

    private createTimeoutLink() {
        return new SetContextLink((context) => {
            const defaultTimeoutSignal = AbortSignal.timeout(context.suwayomi?.timeout ?? BaseClient.TIMEOUT);

            return {
                ...context,
                fetchOptions: {
                    ...context.fetchOptions,
                    signal: context.fetchOptions?.signal
                        ? AbortSignal.any([context.fetchOptions?.signal, defaultTimeoutSignal])
                        : defaultTimeoutSignal,
                },
            };
        });
    }

    private createWSLink() {
        return new GraphQLWsLink(this.wsClient);
    }

    private createLink() {
        const removeTypenameLink = new RemoveTypenameFromVariablesLink();

        return ApolloLink.split(
            ({ query }) => {
                const definition = getMainDefinition(query);
                return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
            },
            this.createWSLink(),
            ApolloLink.from([
                this.createAuthGuardLink(),
                this.createErrorLink(),
                this.createAuthLink(),
                removeTypenameLink,
                this.createTimeoutLink(),
                this.createUploadLink(),
            ]),
        );
    }

    private createWSClient(lazy: boolean = true): void {
        const heartbeatInterval = d(20).seconds.inWholeMilliseconds;

        this.wsClient = createClient({
            lazy,
            url: () => this.getBaseUrl().replaceAll(/http(|s)/g, 'ws'),
            keepAlive: heartbeatInterval,
            retryAttempts: Number.MAX_SAFE_INTEGER,
            shouldRetry: () => true,
            retryWait: async (retries) => {
                const delay = Math.min(d(1).seconds.inWholeMilliseconds * 2 ** retries, heartbeatInterval);

                return new Promise((resolve) => {
                    setTimeout(resolve, delay);
                });
            },
            connectionParams: () => {
                const isAuthRequired = AuthManager.isAuthRequired();
                const accessToken = AuthManager.getAccessToken();

                return {
                    Authorization: isAuthRequired && accessToken ? accessToken : undefined,
                };
            },
        });

        let triedForcedReconnection = false;
        let forcedReconnectionTimestamp = 0;
        let lastHeartbeat = Date.now();

        this.wsClient.on('message', async (e) => {
            lastHeartbeat = Date.now();
            triedForcedReconnection = false;

            if (e.type !== 'error') {
                return;
            }

            if (!AuthManager.isRefreshingToken() && this.isAuthError(e.payload)) {
                try {
                    await BaseClient.refreshAccessToken(this.handleRefreshToken);
                    this.resetWsClient(true);
                } catch (_) {
                    // Ignore
                }
            }
        });

        clearInterval(this.wsClientAliveCheckInterval);
        this.wsClientAliveCheckInterval = setInterval(() => {
            if (!AppInitializer.getStatus().initialized) {
                lastHeartbeat = Date.now();
                return;
            }

            const heartbeatThreshold = heartbeatInterval * 1.5;

            const isHeartbeatMissing = Date.now() - lastHeartbeat > heartbeatThreshold;
            if (!isHeartbeatMissing) {
                return;
            }

            if (!triedForcedReconnection) {
                triedForcedReconnection = true;
                forcedReconnectionTimestamp = Date.now();

                this.wsClient.terminate();

                return;
            }

            const hasForcedReconnectionFailed =
                Date.now() - forcedReconnectionTimestamp > d(15).seconds.inWholeMilliseconds;
            if (!hasForcedReconnectionFailed) {
                return;
            }

            clearInterval(this.wsClientAliveCheckInterval);
            this.resetWsClient(true);
        }, d(5).seconds.inWholeMilliseconds);
    }

    protected createClient(createWsClientLazily?: boolean) {
        this.createWSClient(createWsClientLazily);
        this.client = new ApolloClient({
            cache: new InMemoryCache({ typePolicies }),
            devtools: { enabled: true },
            link: this.createLink(),
        });
    }

    public override updateConfig() {}

    public registerSubscription(restart: () => void): () => void {
        const id = getUniqueId();

        this.activeConnectionSubscriptions.set(id, restart);

        return () => {
            this.activeConnectionSubscriptions.delete(id);
        };
    }

    public useRestartSubscription(restart: () => void) {
        const id = useId();

        this.activeConnectionSubscriptions.set(id, () => {
            restart();
        });

        useEffect(
            () => () => {
                this.activeConnectionSubscriptions.delete(id);
            },
            [id],
        );
    }
}
