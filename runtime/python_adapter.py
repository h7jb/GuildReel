"""Point a trusted, installed Python SDK at the local Gateway and REST server."""
import ast
import importlib
import os
import runpy
import socket
import sys
from pathlib import Path
from urllib.parse import urlsplit

entry = Path(sys.argv[1]).resolve()
sys.argv = [str(entry)]
sys.path[0] = str(entry.parent)
api = os.environ["GUILDREEL_ENDPOINT"]
endpoint = urlsplit(api)


def local_only(event, args):
    if event == "socket.connect":
        address = args[1]
        # asyncio on Windows implements its wakeup pipe as a loopback socket pair.
        if (sys.platform == "win32" and isinstance(address, tuple)
                and address[0] in ("127.0.0.1", "::1")
                and sys._getframe(1).f_code is getattr(socket.socketpair, "__code__", None)):
            return
        if not isinstance(address, tuple) or address[:2] != ("127.0.0.1", endpoint.port):
            raise OSError("GuildReel: external connections are disabled")


def choose_module():
    candidates = ("discord", "disnake", "nextcord")
    for node in ast.walk(ast.parse(entry.read_bytes())):
        if isinstance(node, ast.Import):
            names = [alias.name for alias in node.names]
        elif isinstance(node, ast.ImportFrom) and node.module:
            names = [node.module]
        else:
            continue
        for name in names:
            root = name.split(".")[0]
            if root in candidates:
                return root
    for name in candidates:
        if importlib.util.find_spec(name):
            return name
    raise RuntimeError("Install the bot's Python SDK in the project .venv")


sys.addaudithook(local_only)
import importlib.util
import yarl

module = choose_module()
sdk = importlib.import_module(module)
route = sdk.http.Route
label = module
if module == "discord":
    label = "py-cord" if hasattr(route, "API_BASE_URL") else "discord.py"
if sdk.version_info.major != (3 if module == "nextcord" else 2):
    raise RuntimeError("Unsupported SDK version: " + sdk.__version__)
if hasattr(route, "API_BASE_URL"):
    route.API_BASE_URL = api + "/v10"
else:
    route.BASE = api + "/v10"
sdk.gateway.DiscordWebSocket.DEFAULT_GATEWAY = yarl.URL(
    api.replace("http://", "ws://").removesuffix("/api") + "/gateway"
)
login = sdk.Client.login


async def simulated_login(self, token=None, **kwargs):
    return await login(self, os.environ["DISCORD_TOKEN"], **kwargs)


sdk.Client.login = simulated_login
print("Using", label, sdk.__version__, "• local transport", flush=True)
runpy.run_path(str(entry), run_name="__main__")
