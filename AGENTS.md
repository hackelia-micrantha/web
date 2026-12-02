# Agent guidance

Follow the [shared engineering standards](https://github.com/hackelia-micrantha/.github/blob/main/docs/standards/README.md).

## Project-specific requirements

- Use the current [README.md](README.md), `flake.nix`/`flake.lock` and `yarn.lock` as toolchain authority rather than older version examples in [GEMINI.md](GEMINI.md).
- Cloudflare Pages Functions is the authoritative production runtime. Preserve SSR, accessibility and visual/route validation; local Node execution alone does not qualify that runtime.
