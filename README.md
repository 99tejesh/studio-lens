# Studio Lens

Explore a component, see how it changes and find it on a screen. Studio Lens runs as a browser workspace or a draggable launcher over a host app.

## Run locally

Use Node.js 20 or later. There are no packages to install.

```sh
git clone https://github.com/99tejesh/studio-lens.git
cd studio-lens
npm test
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/). You can also start the local server with `node server.js`. Press Ctrl+C to stop it.

## Try the microphone

1. In **Components**, search for `speak`. Select **Microphone button**.
2. Compare its idle, listening and disabled states. The previews simulate audio without requesting microphone access.
3. Find the screens that use it. Open **Moon lesson** and locate the microphone in the question area.
4. Compare it with the same control on **Practice quiz**.

## Explore the workspace

| Section | What to look for |
| --- | --- |
| Components | Examples, states, design details and usage guidance |
| Screens | The full context around a control |
| Foundations | Shared colours, type, spacing and corner radii |
| Flows & journeys | Steps from a learner's goal to an action |
| Live inspector | Individual controls inside a supplied screen |
| Consistency audit | Questions to review in context |
| Change history | Notes for each version |

Orbit is a fictional learning app. Its screens, placements, review prompts and version notes are sample data. The demo does not scan your project or collect usage statistics.

## Connect your own product

Read the [adapter guide](ADAPTER.md) to replace Orbit with trusted preview components and a versioned catalog. Keep private adapters and product data inside your own project.
