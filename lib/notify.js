export const notify = (message, warn = false) => window.dispatchEvent(new CustomEvent('notify', { detail: { message, warn } }))
