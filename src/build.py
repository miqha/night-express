"""Build the standalone Night Express HTML using only Python's standard library."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import zlib

HERE = Path(__file__).resolve().parent
SCRIPTS = (
    "i18n", "art", "game", "bank", "logic", "plus", "sprint", "auction", "sapper",
    "ricochet", "engine", "detective", "bridges", "extra", "lounge", "trials", "arena",
)
STYLES = ("style", "combo", "sapper", "engine", "detective", "bridges", "lounge", "duo", "stations")
CYRILLIC = re.compile("[а-яёА-ЯЁ]")
STRINGS = re.compile(r"'((?:[^'\\\n]|\\.)*)'")


def read(name):
    return (HERE / name).read_text(encoding="utf-8")


def base64_text(data):
    return base64.b64encode(data).decode("ascii")


def ui_strings(lang):
    pairs = (line.split(" ", 1) for line in read(f"ui.{lang}.txt").splitlines())
    result = []
    for key, value in pairs:
        if int(key) != len(result):
            raise ValueError(f"Unexpected {lang} translation ID {key}")
        result.append(value)
    return result


def pack_cards():
    def cards(name):
        return json.loads(read(name + ".json"))

    data = {}
    for lang, key in [("ru", "loungeCards"), ("en", "loungeEN")]:
        side = [cards(f"{n}.{lang}") for n in ("dilemmas", "team", "estimates")]
        quiz = cards(f"quiz.{lang}")
        words = cards(f"words.{lang}")
        assert [len(d) for d in side] == [600, 300, 300]
        for deck, columns in zip(side, [2, 4, 3]):
            assert all(len(row) == columns and all(str(v).strip() for v in row) for row in deck)
            assert len({row[1] for row in deck}) == len(deck)
        assert len(quiz) == len({row[1].casefold() for row in quiz}) == 928
        assert [len(row) for row in quiz] == [5] * 146 + [3] * 138 + [5] * 644
        assert all(len({str(s).lower() for s in row[2:]}) == 3 for row in quiz if len(row) == 5)
        assert {k: len(v) for k, v in words.items()} == dict(hat=302, joins=160, anagrams=356)
        assert all(len(row[1].split(",")) == 3 for row in words["hat"] + words["joins"])
        data[key] = side
        data["map" + lang.upper()] = quiz
        data["words" + lang.upper()] = words
    assert [row[2] for row in data["loungeCards"][2]] == [row[2] for row in data["loungeEN"][2]]
    decks = {
        "quiz": [data["mapRU"], data["mapEN"]],
        "words": [data["wordsRU"], data["wordsEN"]],
        **{i: [data["loungeCards"][i], data["loungeEN"][i]] for i in range(3)},
    }
    decks[0].append(cards("dilemmas.duo"))
    tags = []
    for key, deck in decks.items():
        raw = json.dumps(deck, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        text = base64_text(zlib.compress(raw.encode("utf-8"), level=9))
        tags.append(f'<script type="application/octet-stream" id="deck-{key}">{text}</script>')
    return "\n".join(tags)


def assemble_script(ru, en):
    # Mark translated text before delivery. The runtime can switch language in place.
    lookup = {s: f"\ue000{i}\ue001" for i, s in enumerate(ru)}

    def piece(text):
        if not CYRILLIC.search(text):
            return text
        label = text.strip()
        if label in lookup:
            return text.replace(label, lookup[label])
        if "aria-label=" in label:
            for i in (33, 67, 79, 355, 407, 416, 420):
                text = text.replace('="' + ru[i], '="' + lookup[ru[i]])
            if not CYRILLIC.search(text):
                return text
        raise ValueError("Missing translation for " + text)

    def translate(match):
        parts = re.split("([<>])", match.group(1))
        return "'" + "".join(piece(s) for s in parts) + "'"

    def module(name):
        raw = read(name + ".js")
        if name in {"art", "bank", "i18n", "logic"}:
            return raw
        return STRINGS.sub(translate, raw)

    code = "\n".join(module(name) for name in SCRIPTS)
    if len(ru) != len(en):
        raise ValueError("Mismatched UI dictionaries")
    ui = json.dumps(list(zip(ru, en)), ensure_ascii=False, separators=(",", ":"))
    boot = f"const ui={ui};\n" + read("boot.js").replace("/* GAME_SOURCES */", code)
    if "</script" in boot.lower():
        raise ValueError("Unexpected closing script tag")
    return "'use strict';\n(()=>{\n" + boot + "\n})();"


def build(output):
    ru, en = ui_strings("ru"), ui_strings("en")
    script = assemble_script(ru, en)
    license_text = (HERE.parent / "LICENSE").read_text(encoding="utf-8").strip()
    if not license_text or "-->" in license_text:
        raise ValueError("Invalid license text for HTML comment")
    values = {
        "LICENSE": license_text,
        "DIGEST": base64_text(hashlib.sha256(script.encode("utf-8")).digest()),
        "COVER": base64_text((HERE / "train.webp").read_bytes()),
        "STYLE": "\n".join(read(name + ".css") for name in STYLES),
        "CARDS": pack_cards(),
        "SCRIPT": script,
    }
    html = read("shell.html")
    for key, value in values.items():
        marker = f"__{key}__"
        if html.count(marker) != 1:
            raise ValueError("Expected one " + marker)
        html = html.replace(marker, value)
    output.write_bytes(html.encode("utf-8"))
    print(f"{output.name} · {output.stat().st_size:,} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("-o", "--output", type=Path, default=HERE.parent / "index.html")
    build(parser.parse_args().output)
