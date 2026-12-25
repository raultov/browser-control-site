export interface SecurityList {
  id: string
  title: string
  /** What the page shows before anybody opens the details. */
  short: string
  items: readonly string[]
}

/** README "Security notes" and "Limitations", shortened. */
export const security: readonly SecurityList[] = [
  {
    id: 'default',
    title: 'By default',
    short: 'No telemetry. Cookie values, credential headers and request bodies are hidden.',
    items: [
      'No telemetry.',
      'Values of cookies and web storage are hidden unless the agent asks for them, and the tools that read them are opt-in.',
      'Credential headers and request bodies are redacted in the network log. Only standard headers known to carry no credential show their value.',
      'Files are read and written only under the working and temporary directories, or the ones you name with `--upload-root`.',
      'Downloads stay in the folder of their own browser instance and never replace a file.',
      'Logs carry tool names, ids and sizes, never payloads or cookies.',
    ],
  },
  {
    id: 'opt-in',
    title: 'Only if you turn it on',
    short:
      'Secret masking, local-only navigation, your real Chrome profile or cookies, and raw protocol commands.',
    items: [
      '`--local` limits navigation to local addresses.',
      '`--secrets` masks the values of a file in every reply.',
      '`--allow-cookie-import` copies your real Chrome cookies into an isolated profile. The agent must ask you first.',
      '`--user-profile` uses your default Chrome profile.',
      '`--tool-groups raw` lists the tools that send raw protocol commands.',
    ],
  },
  {
    id: 'limits',
    title: 'Know the limits',
    short:
      '`--secrets` is not a security boundary, and `--local` does not stop the scripts of a page.',
    items: [
      '`--secrets` is a convenience, not a security boundary. It masks whole values only, and nothing inside an image.',
      '`--local` checks where the server navigates. Scripts of the page can still go anywhere, and its own requests are not restricted.',
      'The debugger port of Firefox gives any local process that reaches it privileged access to that browser. `--no-firefox-debugger` turns it off.',
    ],
  },
]
