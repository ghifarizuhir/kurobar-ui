# kurobar-ui

Shared Svelte 5 overlay UI for [KuroBar](https://github.com/ghifarizuhir/kurobar-core).

## Install

```bash
npm install https://github.com/ghifarizuhir/kurobar-ui/archive/refs/tags/v0.1.0.tar.gz
```

Install the tag archive rather than a `git+https` spec: npm normalizes git dependencies to `git+ssh`, which fails on clean CI runners without SSH keys.

## Use

```svelte
<script lang="ts">
  import { NotchShell, type NotchState } from "kurobar-ui";
  import "kurobar-ui/tokens.css";

  let notchState = $state<NotchState>("idle");
</script>

<NotchShell {notchState} onStateChange={(next) => (notchState = next)} />
```

The package ships source (`.svelte`, `.ts`, `.svg`, `.css`) and needs a Vite + Svelte 5 consumer. `@tauri-apps/api` is an optional peer; browser consumers may alias it to a stub.

## Develop

```bash
npm install
npm run check
npm test
```
