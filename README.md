# kurobar-ui

Shared Svelte 5 overlay UI for [KuroBar](https://github.com/ghifarizuhir/kurobar-core).

## Install

```bash
npm install git+https://github.com/ghifarizuhir/kurobar-ui.git#v0.1.0
```

## Use

```svelte
<script lang="ts">
  import { NotchShell, type NotchState } from "kurobar-ui";
  import "kurobar-ui/tokens.css";

  let notchState = $state<NotchState>("idle");
</script>
```

The package ships source (`.svelte`, `.ts`, `.svg`, `.css`) and needs a Vite + Svelte 5 consumer. `@tauri-apps/api` is an optional peer; browser consumers may alias it to a stub.

## Develop

```bash
npm install
npm run check
npm test
```
