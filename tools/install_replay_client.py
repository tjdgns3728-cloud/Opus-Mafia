"""Install the current Black Ridge viewer into an older replay server without replacing its game rules."""
import argparse
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
GAME = Path("game/games/noir-trpg")
PLAYER = Path("game/webengine/editor/play.html")
PREFIX = "assets/replay-client/"


def install(folder):
    dest = folder / GAME
    if folder.resolve() == ROOT or not (dest / "scripts/20Interface.js").is_file():
        raise ValueError(f"Expected a separate Black Ridge installation: {folder}")
    entry = folder / PLAYER
    old = entry.read_bytes()
    desired = (ROOT / PLAYER).read_bytes()
    # Older engines can have different entry pages. Only replace the two project-loading loops.
    text = old.decode("utf-8")
    if 'const replayPrefix = ' not in text:
        source = desired.decode("utf-8")
        prefix = source[source.index("    const replayPrefix = "):source.index("    const scenes = ")]
        old_loop = '    for (const f of proj.files.filter(f => f.kind === "script")) await load('
        old_css = 'f.kind === "asset" && f.path.endsWith(".css")'
        if text.count(old_loop) != 1 or text.count(old_css) != 1:
            raise ValueError(f"Unrecognized player loader: {entry}")
        first = text.index(old_loop)
        text = text[:first] + prefix + text[text.index("    const scenes = ", first):]
        text = text.replace(old_css, old_css + ' && f.path.startsWith(replayPrefix) === archivedClient')
    target = dest / PREFIX
    for part in ["scripts", "assets"]:
        for item in sorted((ROOT / GAME / part).rglob("*")):
            relative = item.relative_to(ROOT / GAME)
            if not item.is_file() or relative.as_posix().startswith(PREFIX) or item.name == "settings.json":
                continue
            copy = target / relative
            copy.parent.mkdir(parents=True, exist_ok=True)
            if item.suffix in (".css", ".js"):
                data = item.read_bytes().replace(b"/project/assets/", b"/project/assets/replay-client/assets/")
                copy.write_bytes(data)
            else:
                shutil.copyfile(item, copy)
    if text.encode("utf-8") != old:
        backup = entry.with_name("play.before-replay-client.html")
        if not backup.exists():
            backup.write_bytes(old)
        pending = entry.with_suffix(".new")
        pending.write_bytes(text.encode("utf-8"))
        pending.replace(entry)
    print(folder, "replay client installed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("installations", nargs="+", type=Path)
    for path in parser.parse_args().installations:
        install(path.resolve())
