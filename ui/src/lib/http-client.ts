import 'server-only';
import { redirect } from 'next/navigation';
import { generateJWT } from './jwt-service';
import type User from './access/user';

const baseUrl = process.env.NEXT_PUBLIC_API_2_1_BASE_URL as string;
const pollInterval = Number(process.env.API_JOB_POLL_INTERVAL_MS);

if (!Number.isInteger(pollInterval) || pollInterval <= 0 || pollInterval > 2147483647) {
    throw new Error('API_JOB_POLL_INTERVAL_MS must be a valid positive timer interval');
}

enum HTTPMethod {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    DELETE = 'DELETE'
}

enum Status {
    COMPLETED = 'COMPLETED',
    IN_PROGRESS = 'IN_PROGRESS'
}

/**
 * Sleep/wait for the specified milliseconds.
 *
 * @param ms - the time in milliseconds to wait for
 *
 * @returns setTimeout promise
 */
const delay = async (ms = pollInterval) => new Promise((res) => setTimeout(res, ms));

/**
 * Polls to getAsyncJobResult API endpoint until the async job has completed with a result.
 *
 * @param jobId - the jobId returned from the response of an async endpoint
 *
 * @returns The promise of type T
 */
const poll = async <T>(jobId: number, jwtToken: string): Promise<T> => {
    return await fetch(`${baseUrl}/jobs/${jobId}`, { headers: { Authorization: `Bearer ${jwtToken}` } })
        .then((res) => handleFetch(res))
        .then(async (res) => {
            if (res.status === Status.COMPLETED) {
                return res.result;
            }
            await delay();
            return poll<T>(jobId, jwtToken);
        })
        .catch((err) => err);
};

/**
 * Perform a GET request to the specified URL.
 *
 * @param endpoint - the URL to perform the request on
 *
 * @returns The promise of type T
 */
export const getRequest = async <T>(endpoint: string): Promise<T> => {
    const jwtToken = await generateJWT();
    return await fetch(endpoint, { headers: { Authorization: `Bearer ${jwtToken}` } })
        .then((res) => handleFetch(res))
        .catch((err) => err);
};

/**
 * Perform a GET request to the specified URL using a caller-resolved user.
 *
 * @param endpoint - the URL to perform the request on
 * @param user - the user to perform the request with
 *
 * @returns The promise of type T
 * */
export const getRequestWithUser = async <T>(endpoint: string, user: User): Promise<T> => {
    const jwtToken = await generateJWT(user);
    return await fetch(endpoint, { headers: { Authorization: `Bearer ${jwtToken}` } })
        .then((res) => handleFetch(res))
        .catch((err) => err);
};

/**
 * Perform a POST request to the specified URL.
 *
 * @param endpoint - the URL to perform the request on
 * @param body - the request body to perform the request with
 *
 * @returns The promise of type T
 */
export const postRequest = async <T>(
    endpoint: string,
    body?: object | string | string[],
    contentType = 'application/json',
    user?: User
): Promise<T> => {
    const jwtToken = await generateJWT(user);
    return await fetch(endpoint, {
        method: HTTPMethod.POST,
        headers: {
            Authorization: `Bearer ${jwtToken}`,
            'Content-Type': contentType
        },
        body: stringifyBody(body)
    })
        .then((res) => handleFetch(res))
        .catch((err) => err);
};

/**
 * Perform a POST request to the specified URL asynchronously using polling.
 *
 * @param endpoint - the URL to perform the request on
 * @param body - the request body to perform the request with
 *
 * @returns The promise of type T
 */
export const postRequestAsync = async <T>(
    endpoint: string,
    body?: object | string | string[],
    contentType = 'application/json',
    user?: User
): Promise<T> => {
    const jwtToken = await generateJWT(user);
    return await fetch(endpoint, {
        method: HTTPMethod.POST,
        headers: {
            Authorization: `Bearer ${jwtToken}`,
            'Content-Type': contentType
        },
        body: stringifyBody(body)
    })
        .then((res) => handleFetch(res))
        .then((res) => poll<T>(res, jwtToken))
        .catch((err) => err);
};

/**
 * Perform a PUT request to the specified URL.
 *
 * @param endpoint - the URL to perform the request on
 * @param body - the request body to perform the request with
 *
 * @returns The promise of type T
 */
export const putRequest = async <T>(
    endpoint: string,
    body?: object | string | string[],
    contentType = 'application/json',
    user?: User
): Promise<T> => {
    const jwtToken = await generateJWT(user);
    return await fetch(endpoint, {
        method: HTTPMethod.PUT,
        headers: {
            Authorization: `Bearer ${jwtToken}`,
            'Content-Type': contentType
        },
        body: stringifyBody(body)
    })
        .then((res) => handleFetch(res))
        .catch((err) => err);
};

/**
 * Perform a PUT request to the specified URL asynchronously using polling.
 *
 * @param endpoint - the URL to perform the request on
 * @param body - the request body to perform the request with
 *
 * @returns The promise of type T
 */
export const putRequestAsync = async <T>(
    endpoint: string,
    body?: object | string | string[],
    contentType = 'application/json',
    user?: User
): Promise<T> => {
    const jwtToken = await generateJWT(user);
    return await fetch(endpoint, {
        method: HTTPMethod.PUT,
        headers: {
            Authorization: `Bearer ${jwtToken}`,
            'Content-Type': contentType
        },
        body: stringifyBody(body)
    })
        .then((res) => handleFetch(res))
        .then((res) => poll<T>(res, jwtToken))
        .catch((err) => err);
};

/**
 * Perform a DELETE request to the specified URL.
 *
 * @param endpoint - the URL to perform the request on
 * @param body - the request body to perform the request with
 *
 * @returns The promise of type T
 */
export const deleteRequest = async <T>(
    endpoint: string,
    body?: object | string | string[],
    contentType = 'application/json',
    user?: User
): Promise<T> => {
    const jwtToken = await generateJWT(user);
    return await fetch(endpoint, {
        method: HTTPMethod.DELETE,
        headers: {
            Authorization: `Bearer ${jwtToken}`,
            'Content-Type': contentType
        },
        body: stringifyBody(body)
    })
        .then((res) => handleFetch(res))
        .catch((err) => err);
};

/**
 * Perform a DELETE request to the specified URL asynchronously using polling.
 *
 * @param endpoint - the URL to perform the request on
 * @param body - the request body to perform the request with
 *
 * @returns The promise of type T
 */
export const deleteRequestAsync = async <T>(
    endpoint: string,
    body?: object | string | string[],
    contentType = 'application/json',
    user?: User
): Promise<T> => {
    const jwtToken = await generateJWT(user);
    return await fetch(endpoint, {
        method: HTTPMethod.DELETE,
        headers: {
            Authorization: `Bearer ${jwtToken}`,
            'Content-Type': contentType
        },
        body: stringifyBody(body)
    })
        .then((res) => handleFetch(res))
        .then((res) => poll<T>(res, jwtToken))
        .catch((err) => err);
};

/**
 * Helper function for the .then clause of a fetch promise.
 * Redirects failed backend requests to the error page.
 *
 * @param res - the response
 *
 * @returns The res.json()
 */
export const handleFetch = (res: Response) => {
    if (!res.ok) {
        redirect('/error');
    }
    return res.json();
};

/**
 * Helper function to JSON.stringify the body of a request or keep as a string
 * if the passed body is already a string.
 *
 * @param body - the body of a request
 *
 * @returns The stringified body
 */
const stringifyBody = (body: object | string | string[] | undefined) => {
    if (typeof body === 'string') {
        return body;
    }
    return JSON.stringify(body);
};
