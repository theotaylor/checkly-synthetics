import { ApiCheck, AssertionBuilder, type CheckGroupV2 } from 'checkly/constructs'

export interface User {
  id: number
  name: string
  profile_url: string
}

/**
 * Creates an API check that calls a user's profile URL and asserts that:
 *  - the response status is 200
 *  - the returned `id` and `name` match the values in the JSON file
 *
 * The auth token is never in the code. `{{API_TOKEN}}` is resolved by Checkly
 * at run time from a secret environment variable (see README).
 */
export function createUserApiCheck(user: User, group: CheckGroupV2): ApiCheck {
  // The logical ID is based on the user's id, not their position in the file,
  // so reordering the JSON doesn't make Checkly delete and recreate checks.
  return new ApiCheck(`user-api-${user.id}`, {
    name: `User API: ${user.name} (${user.id})`,
    group,
    degradedResponseTime: 5000,
    maxResponseTime: 20000,
    request: {
      method: 'GET',
      url: user.profile_url,
      headers: [{ key: 'Authorization', value: 'Bearer {{API_TOKEN}}' }],
      followRedirects: true,
      skipSSL: false,
      assertions: [
        AssertionBuilder.statusCode().equals(200),
        AssertionBuilder.jsonBody('$.id').equals(user.id),
        AssertionBuilder.jsonBody('$.name').equals(user.name),
      ],
    },
  })
}
