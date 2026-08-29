# UI architecture

The workspace has a persistent navigation/layout shell, a chat sidebar, active thread, composer, profile/search pages, and reusable `Panel`, `Field`, `Badge`, and `Loader` components. Loading, empty, network-error, socket-offline, edit, upload, and destructive-action states are rendered explicitly. The chat layout uses responsive CSS for narrow screens and keyboard-accessible native controls.
