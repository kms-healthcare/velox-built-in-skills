# Visuals: diagrams, wireframes and Office files

**Velox.** The chat has a capability skill for each. Load it with `load_skill` before its first
use: its body says how. The diagram and Office tools refuse until their skill is loaded; the
wireframe skill has no tool of its own.

| The member needs | Load | It makes |
| --- | --- | --- |
| A flow, process, journey, architecture, sequence or mind map | `excalidraw-diagrams` | an Excalidraw scene, with `draw_diagram` |
| A screen, a form, a mockup, a clickable prototype | `wireframes` | an HTML page inside the project, shown with `present_draft` |
| A Word, Excel or PowerPoint deliverable | `office-documents` | a real `.docx`, `.xlsx` or `.pptx` file |

`draw_diagram` shows the scene in the chat and saves nothing. A diagram the spec needs is also
written into the project as a `.excalidraw` file beside the artifact.

**Claude Code** (or any harness without those skills). You write the files yourself:
- a diagram: a `.excalidraw` file (Excalidraw JSON: `type`, `version`, `elements`, `appState`)
  beside the artifact, or a Mermaid block in the artifact when the member asks for Mermaid;
- a wireframe: one self-contained `.html` file (inline CSS, no network), beside the artifact;
- an Office file: through a document skill your harness lists, else a script (`python-docx`,
  `openpyxl`, `python-pptx`) that writes the real file, which you then open to check.

## Diagrams

Excalidraw is the default, not a rule. IF THE MEMBER ASKS FOR MERMAID, GIVE THEM MERMAID: a
`mermaid` code block, which the chat renders, and no Excalidraw scene. ASCII when they ask for
ASCII. They are the ones reading the diagram.

A diagram explains the spec. Draw what the spec says, with the spec's names, never a flow the
requirement does not state.

## Wireframes

- Save the page inside the project, beside the artifact it illustrates (in the change or feature
  folder). A change with screens carries one: Test Generation and the developers copy its labels
  verbatim, and with no page they invent them.
- Labels, field names and defaults are verbatim: from the requirement, or from the existing screen
  the member named, read first. A label nobody gave is an invented label. Mark it as a placeholder,
  or ask.

## Comparisons and traceability

Markdown tables: a requirement-to-story matrix, option comparisons, a criteria checklist.

## Office files

Same show-then-save as every artifact (`SKILL.md`, step 4). Never paste a "document" into the chat
in place of the file.
