---
title: Product knowledge for your running build
description: Check which Dewee build is running, search its read-only product knowledge and use CLI, agent or API tools to find an answer tied to that exact release.
section: resources
order: 3
updated: 2026-11-30
---

Use product knowledge when the question is about Dewee itself, such as which options a command accepts on your gateway. In stable v3.65.0 the runtime can serve a read-only bundle for its exact Git revision. Your workspace's own documents and conversations belong in [Memory and knowledge vault](/docs/concepts/memory-and-knowledge).

## Look up an answer

```bash
dewee product info -o json
dewee product search workspace setup approval
dewee product tree docs
```

Start with `info` to see the bundle status. Search returns matching paths and passages. Pass a returned path to `dewee product read <path>` to read it in context. `dewee product releases` lists installed versions. By default queries target the running build, whose `git_sha` is also available in runtime status. If its bundle is missing, there is no automatic fallback. Use `--ref` to request another installed release explicitly. To inspect the CLI contract itself, use `dewee meta commands --prefix product --read-only -o json`.

## Use from an agent or integration

| Surface | Available reads |
|---|---|
| Agent tools | `product_info`, `product_search`, `product_tree`, `product_read` in `group:product`. They register when the running build's bundle verifies at startup. The minimal profile excludes them. |
| Workspace MCP | `product_info`, `product_releases`, `product_search`, `product_tree`, `product_read` with `customer.observability.read`. |
| Gateway HTTP | `GET /v1/product/info`, `/v1/product/releases`, `/v1/product/search`, `/v1/product/tree` and `/v1/product/read`, with the same read scope. Cancelled requests return 499 and timed-out requests return 504. |

If `info` reports no matching bundle, check the running revision and ask the operator whether it has been installed. A corrupt bundle cannot answer queries. If the binary has no recorded revision, the runtime reports `runtime_build_unknown`.

## Install on a self-hosted gateway

With an authorized source checkout of the same revision used to build the binary, `make product-knowledge` produces the versioned bundle in `dist/product-knowledge`. Set `GOCLAW_PRODUCT_KNOWLEDGE_DIR` to the directory containing the revision directories. An authorized image build can include the prepared bundle with `ENABLE_PRODUCT_KNOWLEDGE=true` and a matching `GIT_SHA` build argument. The image build defaults to excluding it. Only distribute a bundle you are authorized to share with its readers.

After startup, use `dewee product info` to confirm the exact build is available. An operator can turn access off with `GOCLAW_PRODUCT_KNOWLEDGE_DISABLED=true`.
