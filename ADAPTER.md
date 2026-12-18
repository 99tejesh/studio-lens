# Connect a product

Use [demo.js](demo.js) as a mounting example. Supply your own catalog and renderers together. Keep the host's existing access checks in front of both the UI and the data endpoint.

## Mount once

The example assumes an empty div, a validated catalog and two synchronous renderers.

```js
import { mountStudio } from './studio.js';
import { validateCatalog } from './model.js';

export function attach(emptyDiv, catalog, renderExample, renderScreen) {
  return mountStudio(emptyDiv, {
    catalog: validateCatalog(catalog),
    renderExample,
    renderScreen,
    stylesheets: [new URL('./previews.css', import.meta.url).href],
    initialOpen: true,
    showLauncher: false,
    allowExport: false,
  });
}
```

The workspace runs in a shadow root. Supply trusted stylesheet URLs for your previews. Set `initialOpen` to `false` to start closed. Use `studio.open()` and `studio.close()` on the returned instance. With an existing floating button, wire it to that instance and set `showLauncher: false` to avoid a duplicate. Call `studio.destroy()` on unmount or permission loss.

## Provide safe previews

- `renderExample(componentId, state, theme)` returns a fresh DOM element showing the requested state.
- `renderScreen(screenId, theme)` returns a fresh 860 × 540 px root. Put `data-studio-id="mic"` on the microphone control itself when its component ID is `mic`.
- Support `dark` and `light`. Return `null` for unavailable previews. Use synthetic content, replace side effects with inert fixtures and exclude private records. Shadow DOM isolates styles but does not sandbox code.

## Catalog contract

[catalog.js](catalog.js) includes a complete example. Provide `name`, `build`, a boolean `sample` and all seven arrays below. Fields are nonempty strings unless marked otherwise. IDs are stable and unique within each collection. References must resolve.

| Array | Fields per item |
| --- | --- |
| components | id, name, category, purpose, source, aliases[], states[], guidelines[], tokenIds[] |
| screens | id, name, description |
| placements | screenId, controlId, build, proof, targetId (required for rendered proof) |
| tokens | id, name, group, value, approved (boolean) |
| flows | id, name, goal, steps[] with screenId, controlId and label |
| issues | id, title, detail, controlId, severity (`Review` or `Info`) |
| changes | id, title, detail, controlId, version |

Start `states` with `idle`. Add everyday terms and source names to `aliases`. Keep entries in each component list distinct. Each flow requires at least one step.

## Track screen evidence

Generate a fresh catalog alongside each build. Record `proof: "rendered"` only after verifying a visible tagged control in a safe fixture. The model trusts that evidence. A placement contributes to verified usage only when its build matches the catalog and its target ID equals the component ID. Multiple placements on one screen count once. Keep inferred links labelled `inferred` and leave older build IDs intact.

Check the catalog build against the running app before mounting. On mismatch, regenerate or withhold outdated placements. Recreate the instance with updated data when a new build loads. Run the model tests and exercise one round trip in the host before rollout.
