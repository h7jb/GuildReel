# Security policy

The latest release and current main branch are supported. Please report suspected issues privately to the maintainer, h7jb. Use GitHub's **Report a vulnerability** option if available. Otherwise request a private channel in the [community server](https://discord.gg/wx2evxe9bg) without publishing details. Include a minimal example using synthetic data.

## Trust boundaries

- The built-in simulations do not need a token or a network connection. Exported JSON is plaintext. Tickets and private replies may be visible in recordings.
- Studio displays the whole simulated session for debugging, including private replies. Never use production credentials or sensitive conversations.
- Only load handler modules you trust. They execute as normal Node.js code with your user permissions. Custom handlers can access the network or files and are not sandboxed.
- Imported recordings supply data only. A handler path is accepted only as a separate CLI argument. Review data before supplying it to your own code.
