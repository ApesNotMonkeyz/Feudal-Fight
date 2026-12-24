# Tests

gdUnit4 runs every suite in this folder. Run `tools/ci/check.sh import test`.

- `unit/[system]/`: one class or formula at a time
- `integration/[system]/`: scenes and several systems together

Name files `[system]_[feature]_test.gd` and functions `test_[scenario]_[expected]()`.
Setup and CI: `docs/cloud-development.md`.
