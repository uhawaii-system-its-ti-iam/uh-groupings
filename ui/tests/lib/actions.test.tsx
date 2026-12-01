import { vi, describe, beforeAll, it, expect, beforeEach, afterEach } from 'vitest';
import {
    updateOptOut,
    updateSyncDest,
    updateOptIn,
    addAdmin,
    addExcludeMembers,
    addExcludeMembersAsync,
    addIncludeMembers,
    addIncludeMembersAsync,
    groupingOwners,
    addOwners,
    getGroupingMembersIsBasis,
    getGroupingMembersWhereListed,
    getNumberOfGroupingMembers,
    memberAttributeResults,
    memberAttributeResultsAsync,
    optIn,
    optOut,
    removeAdmin,
    removeExcludeMembers,
    removeFromGroups,
    removeIncludeMembers,
    removeOwners,
    resetExcludeGroup,
    resetExcludeGroupAsync,
    resetIncludeGroup,
    resetIncludeGroupAsync,
    sendFeedback,
    sendStackTrace,
    updateDescription,
    getGroupingMembers,
    getNumberOfDirectOwners,
    getDuplicateOwners,
    getMembersExistInInclude,
    getMembersExistInExclude,
    getMembersExistInOwners
} from '@/lib/actions';
import User from '@/lib/access/user';
import { getUser } from '@/lib/access/user.server';
import { Feedback } from '@/lib/types';
import SortBy from '@/app/groupings/[groupingPath]/@tab/_components/grouping-members-table/table-element/sort-by';
import * as JwtService from '@/lib/jwt-service';

const baseUrl = process.env.NEXT_PUBLIC_API_2_1_BASE_URL as string;
const emailBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL as string;
const testUser: User = JSON.parse(process.env.TEST_USER_A as string);
const OPT_IN = process.env.NEXT_PUBLIC_OPT_IN as string;
const OPT_OUT = process.env.NEXT_PUBLIC_OPT_OUT as string;

vi.mock('@/lib/access/user.server', () => ({ getUser: vi.fn() }));

describe('actions', () => {
    const currentUser = testUser;
    let authToken: string;

    const uhIdentifier = 'testiwta';
    const uhIdentifiers = ['testiwta', 'testiwtb'];
    const groupingPath = 'tmp:testiwta:testiwta-aux';
    const groupPaths = [
        `${groupingPath}:include`,
        `${groupingPath}:include`,
        `${groupingPath}:exclude`,
        `${groupingPath}:owners`
    ];

    const mockResponse = {
        resultCode: 'SUCCESS'
    };
    const mockAsyncCompletedResponse = {
        status: 'COMPLETED',
        result: {
            resultCode: 'SUCCESS'
        }
    };
    const mockAsyncInProgressResponse = {
        status: 'IN_PROGRESS'
    };
    const mockError = {
        resultCode: 'FAILURE'
    };

    beforeAll(async () => {
        vi.mocked(getUser).mockResolvedValue(testUser);
        authToken = 'better-auth-application-jwt';
        vi.spyOn(JwtService, 'generateJWT').mockResolvedValue(authToken);
    });

    describe('updateSyncDest', () => {
        const syncDestId = 'uhgmail';
        const status = true;

        it('should make a PUT request at the correct endpoint', async () => {
            await updateSyncDest(groupingPath, syncDestId, status);

            expect(fetch).toHaveBeenCalledWith(
                `${baseUrl}/groupings/${groupingPath}/sync-destination/${syncDestId}/${status}`,
                {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await updateSyncDest(groupingPath, syncDestId, status)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await updateSyncDest(groupingPath, syncDestId, status)).toEqual(mockError);
        });
    });

    describe('updateOptIn', () => {
        const status = true;

        it('should make a PUT request at the correct endpoint', async () => {
            await updateOptIn(groupingPath, status);

            expect(fetch).toHaveBeenCalledWith(
                `${baseUrl}/groupings/${groupingPath}/opt-attribute/${OPT_IN}/${status}`,
                {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await updateOptIn(groupingPath, status)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await updateOptIn(groupingPath, status)).toEqual(mockError);
        });
    });

    describe('updateOptOut', () => {
        const status = false;

        it('should make a PUT request at the correct endpoint', async () => {
            await updateOptOut(groupingPath, status);

            expect(fetch).toHaveBeenCalledWith(
                `${baseUrl}/groupings/${groupingPath}/opt-attribute/${OPT_OUT}/${status}`,
                {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await updateOptOut(groupingPath, status)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await updateOptOut(groupingPath, status)).toEqual(mockError);
        });
    });

    describe('updateDescription', () => {
        const description = 'description';

        it('should make a POST request at the correct endpoint', async () => {
            await updateDescription(description, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/description`, {
                body: description,
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'PUT'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await updateDescription(description, groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await updateDescription(description, groupingPath)).toEqual(mockError);
        });
    });

    describe('AddIncludeMembers', () => {
        it('should make a PUT request at the correct endpoint', async () => {
            await addIncludeMembers(uhIdentifiers, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/include-members`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'PUT'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await addIncludeMembers(uhIdentifiers, groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await addIncludeMembers(uhIdentifiers, groupingPath)).toEqual(mockError);
        });
    });

    describe('addIncludeMembersAsync', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('should make a PUT request at the correct endpoint', async () => {
            await addIncludeMembersAsync(uhIdentifiers, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/include-members/async`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'PUT'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock
                .mockResponseOnce(JSON.stringify(0))
                .mockResponseOnce(JSON.stringify(mockAsyncInProgressResponse))
                .mockResponseOnce(JSON.stringify(mockAsyncCompletedResponse));

            const res = addIncludeMembersAsync(uhIdentifiers, groupingPath);
            await vi.advanceTimersByTimeAsync(5000);

            expect(await res).toEqual(mockAsyncCompletedResponse.result);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            let res = addIncludeMembersAsync(uhIdentifiers, groupingPath);
            expect(await res).toEqual(mockError);

            fetchMock.mockResponseOnce(JSON.stringify(0)).mockRejectOnce(() => Promise.reject(mockError));
            res = addIncludeMembersAsync(uhIdentifiers, groupingPath);
            await vi.advanceTimersByTimeAsync(5000);
            expect(await res).toEqual(mockError);
        });
    });

    describe('addExcludeMembers', () => {
        it('should make a PUT request at the correct endpoint', async () => {
            await addExcludeMembers(uhIdentifiers, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/exclude-members`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'PUT'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await addExcludeMembers(uhIdentifiers, groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await addExcludeMembers(uhIdentifiers, groupingPath)).toEqual(mockError);
        });
    });

    describe('addExcludeMembersAsync', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('should make a PUT request at the correct endpoint', async () => {
            await addExcludeMembersAsync(uhIdentifiers, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/exclude-members/async`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'PUT'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock
                .mockResponseOnce(JSON.stringify(0))
                .mockResponseOnce(JSON.stringify(mockAsyncInProgressResponse))
                .mockResponseOnce(JSON.stringify(mockAsyncCompletedResponse));

            const res = addExcludeMembersAsync(uhIdentifiers, groupingPath);
            await vi.advanceTimersByTimeAsync(5000);

            expect(await res).toEqual(mockAsyncCompletedResponse.result);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            let res = addExcludeMembersAsync(uhIdentifiers, groupingPath);
            expect(await res).toEqual(mockError);

            fetchMock.mockResponseOnce(JSON.stringify(0)).mockRejectOnce(() => Promise.reject(mockError));
            res = addExcludeMembersAsync(uhIdentifiers, groupingPath);
            await vi.advanceTimersByTimeAsync(5000);
            expect(await res).toEqual(mockError);
        });
    });

    describe('groupingOwners', () => {
        it('should make a GET request at the correct endpoint', async () => {
            await groupingOwners(groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/grouping/${groupingPath}/owners`, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await groupingOwners(groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await groupingOwners(groupingPath)).toEqual(mockError);
        });
    });

    describe('addOwners', () => {
        it('should make a POST request at the correct endpoint', async () => {
            await addOwners(uhIdentifiers, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/owners/${uhIdentifiers}`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'POST'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await addOwners(uhIdentifiers, groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await addOwners(uhIdentifiers, groupingPath)).toEqual(mockError);
        });
    });

    describe('addAdmin', () => {
        it('should make a POST request at the correct endpoint', async () => {
            await addAdmin(uhIdentifier);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/admins/${uhIdentifier}`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'POST'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await addAdmin(uhIdentifier)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await addAdmin(uhIdentifier)).toEqual(mockError);
        });
    });

    describe('removeFromGroups', () => {
        it('should make a DELETE request at the correct endpoint', async () => {
            await removeFromGroups(uhIdentifier, groupPaths);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/admins/${groupPaths}/${uhIdentifier}`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await removeFromGroups(uhIdentifier, groupPaths)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await removeFromGroups(uhIdentifier, groupPaths)).toEqual(mockError);
        });
    });

    describe('removeIncludeMembers', () => {
        it('should make a DELETE request at the correct endpoint', async () => {
            await removeIncludeMembers(uhIdentifiers, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/include-members`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await removeIncludeMembers(uhIdentifiers, groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await removeIncludeMembers(uhIdentifiers, groupingPath)).toEqual(mockError);
        });
    });

    describe('removeExcludeMembers', () => {
        it('should make a DELETE request at the correct endpoint', async () => {
            await removeExcludeMembers(uhIdentifiers, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/exclude-members`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await removeExcludeMembers(uhIdentifiers, groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await removeExcludeMembers(uhIdentifiers, groupingPath)).toEqual(mockError);
        });
    });

    describe('removeOwners', () => {
        it('should make a DELETE request at the correct endpoint', async () => {
            await removeOwners(uhIdentifiers, groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/owners/${uhIdentifiers}`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await removeOwners(uhIdentifiers, groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await removeOwners(uhIdentifiers, groupingPath)).toEqual(mockError);
        });
    });

    describe('removeAdmin', () => {
        it('should make a DELETE request at the correct endpoint', async () => {
            await removeAdmin(uhIdentifier);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/admins/${uhIdentifier}`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await removeAdmin(uhIdentifier)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await removeAdmin(uhIdentifier)).toEqual(mockError);
        });
    });

    describe('memberAttributeResults', () => {
        it('should make a POST request at the correct endpoint', async () => {
            await memberAttributeResults(uhIdentifiers);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/members`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'POST'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await memberAttributeResults(uhIdentifiers)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await memberAttributeResults(uhIdentifiers)).toEqual(mockError);
        });
    });

    describe('memberAttributeResultsAsync', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('should make a POST request at the correct endpoint', async () => {
            await memberAttributeResultsAsync(uhIdentifiers);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/members/async`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'POST'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock
                .mockResponseOnce(JSON.stringify(0))
                .mockResponseOnce(JSON.stringify(mockAsyncInProgressResponse))
                .mockResponseOnce(JSON.stringify(mockAsyncCompletedResponse));

            const res = memberAttributeResultsAsync(uhIdentifiers);
            await vi.advanceTimersByTimeAsync(5000);

            expect(await res).toEqual(mockAsyncCompletedResponse.result);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            let res = memberAttributeResultsAsync(uhIdentifiers);
            expect(await res).toEqual(mockError);

            fetchMock.mockResponseOnce(JSON.stringify(0)).mockRejectOnce(() => Promise.reject(mockError));
            res = memberAttributeResultsAsync(uhIdentifiers);
            await vi.advanceTimersByTimeAsync(5000);
            expect(await res).toEqual(mockError);
        });
    });

    describe('optIn', () => {
        it('should make a PUT request at the correct endpoint', async () => {
            await optIn(groupingPath);
            expect(fetch).toHaveBeenCalledWith(
                `${baseUrl}/groupings/${groupingPath}/include-members/${currentUser.uid}/self`,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        'Content-Type': 'application/json'
                    },
                    method: 'PUT'
                }
            );
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await optIn(groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await optIn(groupingPath)).toEqual(mockError);
        });
    });

    describe('optOut', () => {
        it('should make a PUT request at the correct endpoint', async () => {
            await optOut(groupingPath);
            expect(fetch).toHaveBeenCalledWith(
                `${baseUrl}/groupings/${groupingPath}/exclude-members/${currentUser.uid}/self`,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        'Content-Type': 'application/json'
                    },
                    method: 'PUT'
                }
            );
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await optOut(groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await optOut(groupingPath)).toEqual(mockError);
        });
    });

    describe('resetIncludeGroup', () => {
        it('should make a DELETE request at the correct endpoint', async () => {
            await resetIncludeGroup(groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/include`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await resetIncludeGroup(groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await resetIncludeGroup(groupingPath)).toEqual(mockError);
        });
    });

    describe('resetIncludeGroupAsync', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('should make a DELETE request at the correct endpoint', async () => {
            await resetIncludeGroupAsync(groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/include/async`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock
                .mockResponseOnce(JSON.stringify(0))
                .mockResponseOnce(JSON.stringify(mockAsyncInProgressResponse))
                .mockResponseOnce(JSON.stringify(mockAsyncCompletedResponse));

            const res = resetIncludeGroupAsync(groupingPath);
            await vi.advanceTimersByTimeAsync(5000);

            expect(await res).toEqual(mockAsyncCompletedResponse.result);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            let res = resetIncludeGroupAsync(groupingPath);
            expect(await res).toEqual(mockError);

            fetchMock.mockResponseOnce(JSON.stringify(0)).mockRejectOnce(() => Promise.reject(mockError));
            res = resetIncludeGroupAsync(groupingPath);
            await vi.advanceTimersByTimeAsync(5000);
            expect(await res).toEqual(mockError);
        });
    });

    describe('resetExcludeGroup', () => {
        it('should make a DELETE request at the correct endpoint', async () => {
            await resetExcludeGroup(groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/exclude`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await resetExcludeGroup(groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await resetExcludeGroup(groupingPath)).toEqual(mockError);
        });
    });

    describe('resetExcludeGroupAsync', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('should make a DELETE request at the correct endpoint', async () => {
            await resetExcludeGroupAsync(groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/exclude/async`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'DELETE'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock
                .mockResponseOnce(JSON.stringify(0))
                .mockResponseOnce(JSON.stringify(mockAsyncInProgressResponse))
                .mockResponseOnce(JSON.stringify(mockAsyncCompletedResponse));

            const res = resetExcludeGroupAsync(groupingPath);
            await vi.advanceTimersByTimeAsync(5000);

            expect(await res).toEqual(mockAsyncCompletedResponse.result);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            let res = resetExcludeGroupAsync(groupingPath);
            expect(await res).toEqual(mockError);

            fetchMock.mockResponseOnce(JSON.stringify(0)).mockRejectOnce(() => Promise.reject(mockError));
            res = resetExcludeGroupAsync(groupingPath);
            await vi.advanceTimersByTimeAsync(5000);
            expect(await res).toEqual(mockError);
        });
    });

    describe('sendFeedback', () => {
        const feedback: Feedback = {
            name: 'name',
            email: 'email@example.com',
            type: 'type',
            message: 'Message that is long enough.'
        };

        it('should make a POST request at the correct endpoint', async () => {
            await sendFeedback(feedback);
            expect(fetch).toHaveBeenCalledWith(`${emailBaseUrl}/email/send/feedback`, {
                body: JSON.stringify(feedback),
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                method: 'POST'
            });
        });
    });

    describe('sendStackTrace', () => {
        const stackTrace = 'stackTrace';

        it('should make a POST request at the correct endpoint', async () => {
            await sendStackTrace(stackTrace);
            expect(fetch).toHaveBeenCalledWith(`${emailBaseUrl}/email/send/stack-trace`, {
                body: stackTrace,
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'Content-Type': 'text/plain'
                },
                method: 'POST'
            });
        });
    });

    describe('getGroupingMembers', () => {
        const page = 1;
        const size = 20;
        const sortBy = SortBy.NAME;
        const isAscending = true;

        it('should make a GET request at the correct endpoint', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            await getGroupingMembers(groupingPath, { sortBy, isAscending, page, size });
            expect(fetch).toHaveBeenCalledWith(
                `${baseUrl}/groupings/${groupingPath}?` +
                `pageNumber=${page}&pageSize=${size}&sortBy=${sortBy}&isAscending=${isAscending}`,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`
                    }
                }
            );
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await getGroupingMembers(groupingPath, { sortBy, isAscending, page, size })).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await getGroupingMembers(groupingPath, { sortBy, isAscending, page, size })).toEqual(mockError);
        });

        it('throws an Error returned by the request helper', async () => {
            fetchMock.mockReject(() => Promise.reject(new Error('grouping members unavailable')));
            await expect(getGroupingMembers(groupingPath, { sortBy, isAscending, page, size })).rejects.toThrow(
                'grouping members unavailable'
            );
        });
    });

    describe('getNumberOfGroupingMembers', () => {
        it('should make a GET request at the correct endpoint', async () => {
            await getNumberOfGroupingMembers(groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/count`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await getNumberOfGroupingMembers(groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await getNumberOfGroupingMembers(groupingPath)).toEqual(mockError);
        });
    });

    describe('getGroupingMembersIsBasis', () => {
        it('should make a POST request at the correct endpoint', async () => {
            await getGroupingMembersIsBasis(groupingPath, uhIdentifiers);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/is-basis`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${authToken}`
                },
                method: 'POST'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await getGroupingMembersIsBasis(groupingPath, uhIdentifiers)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await getGroupingMembersIsBasis(groupingPath, uhIdentifiers)).toEqual(mockError);
        });
    });

    describe('getGroupingMembersWhereListed', () => {
        it('should make a POST request at the correct endpoint', async () => {
            await getGroupingMembersWhereListed(groupingPath, uhIdentifiers);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/where-listed`, {
                body: JSON.stringify(uhIdentifiers),
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${authToken}`
                },
                method: 'POST'
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await getGroupingMembersWhereListed(groupingPath, uhIdentifiers)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockRejectOnce(() => Promise.reject(mockError));
            expect(await getGroupingMembersWhereListed(groupingPath, uhIdentifiers)).toEqual(mockError);
        });
    });

    describe('getNumberOfDirectOwners', () => {
        it('should make a GET request at the correct endpoint', async () => {
            await getNumberOfDirectOwners(groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/members/${groupingPath}/owners/count`, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });
        });

        it('should handle the successful response', async () => {
            fetchMock.mockResponse(JSON.stringify(mockResponse));
            expect(await getNumberOfDirectOwners(groupingPath)).toEqual(mockResponse);
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await getNumberOfDirectOwners(groupingPath)).toEqual(mockError);
        });
    });

    describe('getDuplicateOwners', () => {
        const mockDuplicateOwners = {
            '99997010': {
                uhUuid: '99997010',
                name: 'Testf-iwt-a TestIAM-staff',
                uid: 'testiwta',
                paths: ['direct', 'owner-grouping:owners']
            },
            '99997027': {
                uhUuid: '99997027',
                name: 'Testf-iwt-b TestIAM-staff',
                uid: 'testiwtb',
                paths: ['owner-grouping-1:owners', 'owner-grouping-2:owners']
            }
        };

        it('should make a GET request at the correct endpoint', async () => {
            await getDuplicateOwners(groupingPath);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/owners/duplicates`, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });
        });

        it('should return duplicate owners when they exist', async () => {
            fetchMock.mockResponse(JSON.stringify(mockDuplicateOwners));
            const result = await getDuplicateOwners(groupingPath);
            expect(result).toEqual(mockDuplicateOwners);
            expect(Object.keys(result).length).toBe(2);
        });

        it('should return empty object when no duplicates exist', async () => {
            fetchMock.mockResponse(JSON.stringify({}));
            const result = await getDuplicateOwners(groupingPath);
            expect(result).toEqual({});
            expect(Object.keys(result).length).toBe(0);
        });

        it('should handle each duplicate owner with correct structure', async () => {
            fetchMock.mockResponse(JSON.stringify(mockDuplicateOwners));
            const result = await getDuplicateOwners(groupingPath);

            Object.values(result).forEach((owner) => {
                expect(owner).toHaveProperty('uhUuid');
                expect(owner).toHaveProperty('name');
                expect(owner).toHaveProperty('uid');
                expect(owner).toHaveProperty('paths');
                expect(Array.isArray(owner.paths)).toBe(true);
                expect(owner.paths.length).toBeGreaterThan(0);
            });
        });

        it('should handle the error response', async () => {
            fetchMock.mockReject(() => Promise.reject(mockError));
            expect(await getDuplicateOwners(groupingPath)).toEqual(mockError);
        });

        it('should validate input groupingPath as string', async () => {
            const invalidPath = 123 as unknown as string;
            await expect(getDuplicateOwners(invalidPath)).rejects.toThrow();
        });
    });

    describe('member existence checks', () => {
        it.each([
            ['include-members', getMembersExistInInclude],
            ['exclude-members', getMembersExistInExclude],
            ['owners', getMembersExistInOwners]
        ] as const)('posts identifiers to the %s membership check', async (group, request) => {
            await request(groupingPath, uhIdentifiers);
            expect(fetch).toHaveBeenCalledWith(`${baseUrl}/groupings/${groupingPath}/${group}/in-list`, {
                body: JSON.stringify(uhIdentifiers),
                headers: { Authorization: `Bearer ${authToken}`, 'Content-Type': 'application/json' },
                method: 'POST'
            });
        });
    });
});
