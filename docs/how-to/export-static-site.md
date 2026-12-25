# Export a static site

Export your presentation as standalone static HTML for hosting anywhere.

```sh
slidesk save -t public my-talk
```

The `-t` / `--target` option specifies the output directory.

## Output structure

```
public/
├── index.html         # the full presentation
├── slidesk.css        # presentation styles
├── slidesk.js         # presentation scripts
├── notes.html         # speaker view, with your notes
├── slidesk-notes.js
├── slidesk-notes.css
├── manifest.json      # PWA manifest
├── favicon.svg        # favicon
└── <assets>           # copied from your talk directory
```

## Serve locally

```sh
npx serve public
```

## Speaker notes

The export always holds the speaker view, `notes.html`, and your notes are in the source of `index.html` too: anyone who opens the published site can read them. Keep anything confidential out of the notes of a talk you publish.
