import { platforms } from '@/data/install'
import { installStore } from '@/state/installStore'
import { readEnum } from '@/toolcore/input'
import { defineTool, InputError, text } from '@/toolcore/result'

const platformIds = platforms.map(({ id }) => id)
const methodIds = [...new Set(platforms.flatMap(({ methods }) => methods.map(({ id }) => id)))]

/**
 * Not in the portable tools, and not marked read-only: it changes the page, so
 * that the person sees the command their agent is about to run.
 */
export const getInstallCommand = defineTool({
  name: 'get-install-command',
  description:
    'Returns the commands that install browser-control-mcp on an operating system, and shows them on the page: it opens the tab of that system and scrolls to it.',
  inputSchema: {
    type: 'object',
    properties: {
      platform: {
        type: 'string',
        enum: platformIds,
        description: 'Where to install it. docker is an amd64 image; source builds it with Rust.',
      },
      method: {
        type: 'string',
        enum: methodIds,
        description: 'Default: the first one the platform has.',
      },
    },
    required: ['platform'],
  },
  behavior: { readOnly: false },
  execute(input) {
    const platformId = readEnum(input, 'platform', platformIds)
    const platform = platforms.find(({ id }) => id === platformId)!
    const available = platform.methods.map(({ id }) => id)
    const methodId = readEnum(input, 'method', methodIds, available[0])
    const method = platform.methods.find(({ id }) => id === methodId)
    if (!method) {
      throw new InputError(`${platformId} has no ${methodId}. It has: ${available.join(', ')}.`)
    }

    installStore.select(platformId)
    let shown = 'install-server'
    if (methodId !== available[0]) {
      const list = document.getElementById('install-methods') as HTMLDetailsElement | null
      if (list) list.open = true
      shown = `install-method-${methodId}`
    }
    const show = () => document.getElementById(shown)?.scrollIntoView()
    show()
    // React renders the tab in a microtask. One of another height moves the row.
    queueMicrotask(show)

    const others = available.filter((id) => id !== methodId)
    return text(
      [
        `${method.title}, ${platform.label}. ${method.note}`,
        ...(platform.intro ? [platform.intro] : []),
        ...method.snippets.map(({ label, code }) => `${label}:\n${code}`),
        ...(method.link ? [`${method.link.label}: ${method.link.href}`] : []),
        ...(others.length > 0 ? [`Other methods: ${others.join(', ')}.`] : []),
        'Then add it to the AI client with get-client-config.',
      ].join('\n\n'),
    )
  },
})
