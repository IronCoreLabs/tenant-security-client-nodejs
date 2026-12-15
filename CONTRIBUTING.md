# Contributing to Tenant Security Client NodeJS

## Running a Tenant Security Proxy

See our [TSP documentation](https://ironcorelabs.com/docs/saas-shield/tenant-security-proxy/overview) for information about how to get your own TSP running to test against.

## Tests

This client has both a set of unit tests as well as several integration test suites. Because of the complexity of the various services required to run non-unit test suites, these tests require additional setup, which is explained below.

### Unit Tests

Tests that check functionality that is contained within the client.

```
yarn test
```

#### Local Development Integration Tests

These tests are meant for local developers to be able to do a full end-to-end test from the client all the way through to the Config Broker. This test will perform multiple round-trip encryption and decryption tests and verify that the data is successfully decrypted to its original value. This test assumes that you've done the work of setting up the Tenant Security Proxy from above as well as setting up the associated Config Broker vendor account with a tenant and a KMS config. Open the [`LocalRoundTrip.test.ts`](src/tests/LocalRoundTrip.test.ts) file and set the values for your `LOCAL_TENANT_ID` and `LOCAL_API_KEY` within the test class. Once
set you can run them via:

```
yarn local
```

#### Complete Integration Tests

We've created a number of accounts within a Config Broker dev environment that have tenants set up for all the different KMS types that we support. This allows us to run a more complete suite of integration tests that exercise more parts of both the client as well as the Tenant Security Proxy. These tests are not runnable by the public. You can view the results of these test runs in [CI](https://github.com/IronCoreLabs/tenant-security-client-nodejs/actions).

## Publishing

Releases are published to NPM from CI using [Trusted Publishing](https://docs.npmjs.com/trusted-publishers).

-   PR and merge the `CHANGELOG.md` entry for the release.
-   Run the [Bump Version](https://github.com/IronCoreLabs/tenant-security-client-nodejs/actions/workflows/bump-version.yaml) action. By default it releases the version in `package.json` without its `-pre` suffix. We use _semver_ semantics, so if the release breaks any interfaces to consumers of the package, enter a different version when running the action.
-   Bump Version tags the release, creates a GitHub release, and moves `main` to the next `-pre` version. The GitHub release triggers the Typescript Publish action, which builds the package and publishes it to NPM.

## CI Automated Tests

The CI job runs tests using the [tenant-security-proxy](https://github.com/IronCoreLabs/tenant-security-proxy) repo.
If your tests don't build again the default branch of that repo, you can change it by adding a command to the pull request. The
comment should contain the string `CI_branches` and a JSON object like
`{"tenant-security-proxy": "some_branch"}`. You can include formatting, prose, or a haiku,
but no `{` or `}` characters. Example:

```
CI_branches: `{"tenant-security-proxy": "some_branch"}`

This new branch needs to build against some_branch.
```
