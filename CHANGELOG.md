# Changelog

## [2.1.0](https://github.com/yolonir/pi-codemcp/compare/v2.0.2...v2.1.0) (2026-11-30)


### Features

* pre-import supported stdlib modules in sandbox programs ([#80](https://github.com/yolonir/pi-codemcp/issues/80)) ([e9b6585](https://github.com/yolonir/pi-codemcp/commit/e9b6585436b435d3d85616585cbae7509e92978c))


### Bug Fixes

* update Python, TypeScript, and GitHub Actions dependencies ([#81](https://github.com/yolonir/pi-codemcp/issues/81)) ([c236b1c](https://github.com/yolonir/pi-codemcp/commit/c236b1c596c577623da6f3862a15e4296b665a11))

## [2.0.2](https://github.com/yolonir/pi-codemcp/compare/v2.0.1...v2.0.2) (2026-11-03)


### Bug Fixes

* warm server catalogs during startup ([#75](https://github.com/yolonir/pi-codemcp/issues/75)) ([9e6beb5](https://github.com/yolonir/pi-codemcp/commit/9e6beb53527f6da03a051f7e3a915df5e68ac65a))

## [2.0.1](https://github.com/yolonir/pi-codemcp/compare/v2.0.0...v2.0.1) (2026-10-28)


### Bug Fixes

* allow larger remote SSE events ([#71](https://github.com/yolonir/pi-codemcp/issues/71)) ([5bf846a](https://github.com/yolonir/pi-codemcp/commit/5bf846a8ccb45b9b32c0f3fcdd79b98738ddae40))

## [2.0.0](https://github.com/yolonir/pi-codemcp/compare/v1.5.2...v2.0.0) (2026-10-24)


### Features

* add MCP configuration profiles ([#65](https://github.com/yolonir/pi-codemcp/issues/65)) ([0fab9ff](https://github.com/yolonir/pi-codemcp/commit/0fab9ff879f4c77bc5c8d8af7a2defe9e544a3c1))
* add MCP servers from the CodeMCP manager ([59046d8](https://github.com/yolonir/pi-codemcp/commit/59046d8a318039a010b61ec1882ae267551406e8)), closes [#63](https://github.com/yolonir/pi-codemcp/issues/63)
* modernize dependencies and native Monty execution ([#69](https://github.com/yolonir/pi-codemcp/issues/69)) ([301ac5e](https://github.com/yolonir/pi-codemcp/commit/301ac5ed2b2064f2ca02a1083229c992abc7d9db))


### Bug Fixes

* preserve tool relevance in large catalog search ([#68](https://github.com/yolonir/pi-codemcp/issues/68)) ([90c42bc](https://github.com/yolonir/pi-codemcp/commit/90c42bc4ec7e47b7fab3ee68cf14c18028732307))
* refresh in-extension changelog for 2.0.0 ([7a476cd](https://github.com/yolonir/pi-codemcp/commit/7a476cd90e324f479884608c9822c10c6a29d081))

## [1.5.2](https://github.com/yolonir/pi-codemcp/compare/v1.5.1...v1.5.2) (2026-09-18)


### Bug Fixes

* preserve JSON aliases during argument and result normalization ([#57](https://github.com/yolonir/pi-codemcp/issues/57)) ([16767d3](https://github.com/yolonir/pi-codemcp/commit/16767d341fa556c74d34dd247153b2c2771f947b))

## [1.5.1](https://github.com/yolonir/pi-codemcp/compare/v1.5.0...v1.5.1) (2026-09-18)


### Bug Fixes

* route Jev using the agent's current intent ([#54](https://github.com/yolonir/pi-codemcp/issues/54)) ([510be89](https://github.com/yolonir/pi-codemcp/commit/510be8943fe55cb6d39b40567c6e9d2e60423e8a))

## [1.5.0](https://github.com/yolonir/pi-codemcp/compare/v1.4.0...v1.5.0) (2026-09-18)


### Features

* add on-demand Jev tool routing ([#52](https://github.com/yolonir/pi-codemcp/issues/52)) ([a1c7e4d](https://github.com/yolonir/pi-codemcp/commit/a1c7e4d6ea76ae4fad391556ca3c9be2b10d27b7))
* report live preflight/execution progress during sandbox runs ([#49](https://github.com/yolonir/pi-codemcp/issues/49)) ([b3a3a5f](https://github.com/yolonir/pi-codemcp/commit/b3a3a5f107b02fb55e7645d7e514fa029f6e108d))

## [1.4.0](https://github.com/yolonir/pi-codemcp/compare/v1.3.3...v1.4.0) (2026-08-31)


### Features

* edit and rerun last execution ([#47](https://github.com/yolonir/pi-codemcp/issues/47)) ([e22f39d](https://github.com/yolonir/pi-codemcp/commit/e22f39d2798d1e44f6966807247fa6b3e20e56de))

## [1.3.3](https://github.com/yolonir/pi-codemcp/compare/v1.3.2...v1.3.3) (2026-08-31)


### Bug Fixes

* support dynamically built SDK arguments ([#45](https://github.com/yolonir/pi-codemcp/issues/45)) ([d61fdc9](https://github.com/yolonir/pi-codemcp/commit/d61fdc9534d4497ba660600ee7e6c275a87ddf5f))

## [1.3.2](https://github.com/yolonir/pi-codemcp/compare/v1.3.1...v1.3.2) (2026-07-28)


### Bug Fixes

* stop repeated OAuth re-logins for remote MCP servers ([9f56206](https://github.com/yolonir/pi-codemcp/commit/9f5620694528e29f9f9dd5544ccf49257fd7c86c))
* stop repeated OAuth re-logins for remote MCP servers ([a69d01d](https://github.com/yolonir/pi-codemcp/commit/a69d01d4ab58b2c5f30066efedd4b2f11948aebd))

## [1.3.1](https://github.com/yolonir/pi-codemcp/compare/v1.3.0...v1.3.1) (2026-07-28)


### Bug Fixes

* honor sibling type in allOf schema stubs ([219236f](https://github.com/yolonir/pi-codemcp/commit/219236f1eee193820e482d9c23d665696e16f98a))
* honor sibling type in allOf schema stubs ([6cc6d5d](https://github.com/yolonir/pi-codemcp/commit/6cc6d5dea8c327c97d05d5bd2e841d2cc6f3c898))

## [1.3.0](https://github.com/yolonir/pi-codemcp/compare/v1.2.2...v1.3.0) (2026-07-23)


### Features

* reduce CodeMCP execution failures ([9c2ad75](https://github.com/yolonir/pi-codemcp/commit/9c2ad759eae922d2918e8be605489edae4b24f5c))

## [1.2.2](https://github.com/yolonir/pi-codemcp/compare/v1.2.1...v1.2.2) (2026-07-22)


### Bug Fixes

* simplify manager UX and stabilize OAuth callbacks ([c30d00a](https://github.com/yolonir/pi-codemcp/commit/c30d00a1ee337697dbc390d54fe9651e018e3805))
* simplify manager UX and stabilize OAuth callbacks ([227f56d](https://github.com/yolonir/pi-codemcp/commit/227f56d22ee512da7308c095964cf489a5ec3276))

## [1.2.1](https://github.com/yolonir/pi-codemcp/compare/v1.2.0...v1.2.1) (2026-07-22)


### Bug Fixes

* tolerate unavailable servers during unscoped search ([51203a2](https://github.com/yolonir/pi-codemcp/commit/51203a243a6496918dc931d90dd1ae7a8f54b7e7))
* tolerate unavailable servers during unscoped search ([011eef7](https://github.com/yolonir/pi-codemcp/commit/011eef737d5d64a3c32cfccfc6f960c0ea38270a))

## [1.2.0](https://github.com/yolonir/pi-codemcp/compare/v1.1.2...v1.2.0) (2026-07-20)


### Features

* add assisted issue reporting ([9c4806c](https://github.com/yolonir/pi-codemcp/commit/9c4806c57af7de46cdd2d9bfad4b578ea4fb4a8b))
* add assisted issue reporting ([c8ee585](https://github.com/yolonir/pi-codemcp/commit/c8ee585fc3bff4c9515995e1631392726bdb6b24))


### Bug Fixes

* validate saved chains against Monty runtime ([dec3453](https://github.com/yolonir/pi-codemcp/commit/dec34539db77bed0d1dff466463297776592fb62))
* validate saved chains against Monty runtime ([f723471](https://github.com/yolonir/pi-codemcp/commit/f723471b0c124f09825fd2250470f9cfbc173adf))

## [1.1.2](https://github.com/yolonir/pi-codemcp/compare/v1.1.1...v1.1.2) (2026-07-20)


### Bug Fixes

* allow OAuth discovery to await callbacks ([6613d6b](https://github.com/yolonir/pi-codemcp/commit/6613d6b9d829716f298334d3eee1c41afa5dfeac))
* correct sidecar cwd and OAuth handling ([85f0c75](https://github.com/yolonir/pi-codemcp/commit/85f0c75d6b5df4e867e4dd1683ac0c301ac44129))
* preserve project cwd for sidecar ([3ec98e7](https://github.com/yolonir/pi-codemcp/commit/3ec98e70d448b7b755245e2578c4ffc52b0ebf64))
* register OAuth clients as public PKCE clients ([28499a6](https://github.com/yolonir/pi-codemcp/commit/28499a6c9508a934b55c32479068f1ea6ec47dbc))

## [1.1.1](https://github.com/yolonir/pi-codemcp/compare/v1.1.0...v1.1.1) (2026-07-19)


### Bug Fixes

* publish pi.dev gallery image ([63fb03e](https://github.com/yolonir/pi-codemcp/commit/63fb03e80cb97b2b1164ba38fd90915981710106))
* publish pi.dev gallery image ([#16](https://github.com/yolonir/pi-codemcp/issues/16)) ([f1c8d55](https://github.com/yolonir/pi-codemcp/commit/f1c8d55d8602601e2c77be8f48357fdcedddf703))

## [1.1.0](https://github.com/yolonir/pi-codemcp/compare/v1.0.0...v1.1.0) (2026-07-19)


### Features

* improve CodeMCP discovery, diagnostics, and telemetry ([#9](https://github.com/yolonir/pi-codemcp/issues/9)) ([f114282](https://github.com/yolonir/pi-codemcp/commit/f11428291c524bc361be312af7454ea30116636b))
* **sidecar:** add stable codemcp CLI ([#10](https://github.com/yolonir/pi-codemcp/issues/10)) ([53b59b8](https://github.com/yolonir/pi-codemcp/commit/53b59b87bb03d0a0750b1b696edef73f0751b065))


### Performance Improvements

* streamline quality and release checks ([#12](https://github.com/yolonir/pi-codemcp/pull/12)) ([fd29b00](https://github.com/yolonir/pi-codemcp/commit/fd29b004ce49463b6b04653699af2408db13866c))

## [1.0.0](https://github.com/yolonir/pi-codemcp/compare/v0.1.0...v1.0.0) (2026-07-18)


### Features

* add CodeMCP dashboard and policy controls ([30dcb1c](https://github.com/yolonir/pi-codemcp/commit/30dcb1cd8d46778e295b4b608baab1407cb8f00b))
* add project-scoped chains and staged settings ([1472499](https://github.com/yolonir/pi-codemcp/commit/14724991df6c6d32731315280b38c13aee4d2d84))
* add reusable saved MCP chains ([efa98e6](https://github.com/yolonir/pi-codemcp/commit/efa98e63bee2480d2567b4ee8db3ba8d287989c2))
* prepare pi-codemcp for release ([24cda3e](https://github.com/yolonir/pi-codemcp/commit/24cda3e02c100b3fedd402cbd2669731a379ef5a))


### Bug Fixes

* handle zero-row CI terminals ([566e96f](https://github.com/yolonir/pi-codemcp/commit/566e96f214dc907e4239584dd6b189fcae4557dc))
* keep CodeMCP modal frame visible ([bbd34f9](https://github.com/yolonir/pi-codemcp/commit/bbd34f981a870bcc11be3a50e3bd4a7e23990174))
* refine responsive tool details ([86a9677](https://github.com/yolonir/pi-codemcp/commit/86a96771a56f23d4c583ece3aa363da1d6e07b3a))
* stage all manager toggles ([731e3e2](https://github.com/yolonir/pi-codemcp/commit/731e3e2dfc3f6f1a84610cd81a2f322e3557a7ab))
* stream quality gate in CI ([771993c](https://github.com/yolonir/pi-codemcp/commit/771993ce9ac3c4a2583d611f208122c5b39808ba))


### Miscellaneous Chores

* configure automated releases ([#5](https://github.com/yolonir/pi-codemcp/issues/5)) ([18e5771](https://github.com/yolonir/pi-codemcp/commit/18e5771e4bc829802a8a7bafa2e7f0aad31b59b2))
