# Security policy

The latest release and current main branch are supported. Please report suspected issues privately to the maintainer, h7jb. Use GitHub's **Report a vulnerability** option if available. Otherwise request a private channel in the [community server](https://discord.gg/wx2evxe9bg) without publishing details. Include a minimal example using synthetic data.

## Trust boundaries

- The built-in simulations do not need a token or a network connection. Exported JSON is plaintext. Tickets and private replies may be visible in recordings.
- Studio displays the whole simulated session for debugging, including private replies. Never use production credentials or sensitive conversations.
- Only load handler modules you trust. They execute as normal Node.js code with your user permissions. Custom handlers can access the network or files and are not sandboxed.
- Imported recordings supply data only. A handler path is accepted only as a separate CLI argument. Review data before supplying it to your own code.

## Running bot projects

The local runner executes real project code with your operating system account's permissions. Use a trusted copy without secrets or production data. Never point the runner at unreviewed code. It does not provide a sandbox. A bot can read and write files or launch other processes. Adapters restrict common socket calls as a best effort. They cannot contain arbitrary code, native modules or other processes. Use a disposable environment with network isolation when appropriate.

Keep the private loopback URL in your terminal private. It grants control of the local runner, including the ability to start projects. Close the terminal session with Ctrl+C when finished. Console logs may contain private details from the bot. Do not publish them without review. The browser receives the simulated guild state, including other members' private messages. Visibility filtering is for testing only.
