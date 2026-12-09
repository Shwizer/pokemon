"""Inventory APK ZIP containers and optionally copy selected static resources."""

import argparse
from collections import Counter
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import stat
import zipfile


MAX_ARCHIVE = 512 * 1024**2
MAX_NESTED = 128 * 1024**2
MAX_ENTRY = 32 * 1024**2
MAX_OUTPUT = 128 * 1024**2
MAX_ENTRIES = 25_000
CHUNK = 1024**2
MEDIA = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".ttf", ".otf", ".ogg", ".wav", ".mp3"}
TEXT_RESOURCES = {"assets/game_tip.txt", "assets/localize.CHS"}
RESERVED = re.compile(r"(?:CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|COM[0-9¹²³]|LPT[0-9¹²³])$", re.I)


def checked_type(path):
    info = path.lstat()
    if stat.S_ISLNK(info.st_mode) or getattr(info, "st_file_attributes", 0) & 0x400:
        raise ValueError(f"Link or reparse point rejected: {path}")
    return info.st_mode


def check_parents(path):
    for parent in reversed(path.parents):
        if not stat.S_ISDIR(checked_type(parent)):
            raise ValueError(f"Expected directory: {parent}")


def member_path(name):
    parts = name.removesuffix("/").split("/")
    if len(name) > 1024 or len(parts) > 32:
        raise ValueError("ZIP path exceeds allowed dimensions")
    for part in parts:
        if (
            part in {"", ".", ".."}
            or part.endswith((" ", "."))
            or len(part.encode("utf-16-le")) > 510
            or re.search(r'[\\:\x00-\x1f\x7f<>|?*"]', part)
            or RESERVED.fullmatch(part.split(".")[0].rstrip(" "))
        ):
            raise ValueError(f"Unsafe ZIP path: {name!r}")
    return PurePosixPath(*parts)


def inspect_members(archive):
    members = archive.infolist()
    if len(members) > MAX_ENTRIES:
        raise ValueError("ZIP contains too many entries")
    names = set()
    files = set()
    directories = {}
    for entry in members:
        path = member_path(entry.orig_filename)
        if entry.orig_filename != entry.filename:
            raise ValueError("ZIP filename contains a NUL byte")
        file_type = stat.S_IFMT(entry.external_attr >> 16)
        if file_type not in {0, stat.S_IFDIR if entry.is_dir() else stat.S_IFREG}:
            raise ValueError(f"Unsupported ZIP file type: {path}")
        if entry.create_system == 0 and entry.external_attr & 0x400:
            raise ValueError(f"ZIP reparse point rejected: {path}")
        key = path.as_posix().casefold()
        if key in names:
            raise ValueError(f"Duplicate ZIP path: {path}")
        names.add(key)
        parents = path.parents if not entry.is_dir() else (path, *path.parents)
        if not entry.is_dir():
            files.add(key)
        for parent in parents:
            key = parent.as_posix().casefold()
            if directories.setdefault(key, parent) != parent:
                raise ValueError(f"Conflicting ZIP directory spelling: {parent}")
    if files.intersection(directories):
        raise ValueError("ZIP file path conflicts with a directory")
    return members


def check_payload(entry, limit):
    if (
        entry.is_dir()
        or entry.flag_bits & 1
        or entry.compress_type not in {zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED}
        or entry.file_size > limit
        or entry.file_size > 100 * max(1, entry.compress_size)
    ):
        raise ValueError(f"ZIP entry outside extraction limits: {entry.filename}")


def is_static_resource(entry):
    name = entry.filename
    return name in TEXT_RESOURCES or (
        name.startswith(("assets/", "res/")) and PurePosixPath(name).suffix.lower() in MEDIA
        and not entry.is_dir()
    )


def copy_resource(archive, entry, root):
    target = root.joinpath(*member_path(entry.filename).parts)
    target.parent.mkdir(parents=True, exist_ok=True)
    check_parents(target)
    digest = hashlib.sha256()
    size = 0
    with archive.open(entry) as source, target.open("xb") as destination:
        while block := source.read(CHUNK):
            size += len(block)
            if size > entry.file_size:
                raise ValueError(f"ZIP size mismatch: {entry.filename}")
            digest.update(block)
            destination.write(block)
    if size != entry.file_size:
        raise ValueError(f"ZIP size mismatch: {entry.filename}")
    return {"path": target.relative_to(root.parent).as_posix(), "bytes": size, "sha256": digest.hexdigest()}


def archive_report(members):
    return {
        "entries": len(members),
        "compression_methods": dict(Counter(entry.compress_type for entry in members)),
        "by_root": dict(Counter(entry.filename.split("/")[0] for entry in members)),
        "members": [
            {"name": entry.filename, "bytes": entry.file_size, "stored_bytes": entry.compress_size,
             "zip_method": entry.compress_type, "crc32": f"{entry.CRC:08x}"}
            for entry in members
        ],
    }


def create_report(source, destination, *, nested=None, extract=False):
    source = source.absolute()
    destination = destination.absolute()
    check_parents(source)
    check_parents(destination)
    if not stat.S_ISREG(checked_type(source)) or source.stat().st_size > MAX_ARCHIVE:
        raise ValueError("APK must be a regular file within the archive size limit")
    if destination.exists() or destination.is_symlink():
        raise ValueError("Output directory must be new")
    with source.open("rb") as stream, zipfile.ZipFile(stream) as apk:
        stream.seek(0)
        report = {"apk": source.name, "apk_bytes": source.stat().st_size,
                  "apk_sha256": hashlib.file_digest(stream, "sha256").hexdigest()}
        apk_members = inspect_members(apk)
        report["apk_zip"] = archive_report(apk_members)
        with io.BytesIO() as nested_bytes:
            nested_zip = None
            try:
                archives = [("apk_resources", apk, apk_members)]
                if nested is not None:
                    entry = apk.getinfo(nested)
                    check_payload(entry, MAX_NESTED)
                    with apk.open(entry) as member:
                        nested_bytes.write(member.read(MAX_NESTED + 1))
                    if nested_bytes.tell() != entry.file_size:
                        raise ValueError("Nested ZIP size mismatch")
                    nested_zip = zipfile.ZipFile(nested_bytes)
                    nested_members = inspect_members(nested_zip)
                    report["nested_zip"] = {"apk_member": nested, **archive_report(nested_members)}
                    archives.append(("nested_resources", nested_zip, nested_members))
                work = [
                    (name, archive, entry)
                    for name, archive, members in archives for entry in members
                    if extract and is_static_resource(entry)
                ]
                if sum(entry.file_size for _, _, entry in work) > MAX_OUTPUT:
                    raise ValueError("Selected resources exceed output size limit")
                for _, _, entry in work:
                    check_payload(entry, MAX_ENTRY)
                destination.mkdir()
                report["extracted"] = [
                    copy_resource(archive, entry, destination / name) for name, archive, entry in work
                ]
            finally:
                if nested_zip is not None:
                    nested_zip.close()
    with (destination / "inventory.json").open("x", encoding="utf-8") as stream:
        json.dump(report, stream, indent=2, ensure_ascii=False)
        stream.write("\n")
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", type=Path)
    parser.add_argument("--out", type=Path, required=True, help="New output directory")
    parser.add_argument("--nested", metavar="ZIP_MEMBER", help="Inventory one nested ZIP by APK member name")
    parser.add_argument("--extract-data", action="store_true", help="Copy selected media, fonts and localizations")
    args = parser.parse_args()
    try:
        report = create_report(args.apk, args.out, nested=args.nested, extract=args.extract_data)
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as error:
        parser.exit(1, f"{error}\n")
    print(f"Inventoried {report['apk_zip']['entries']} APK entries. Extracted {len(report['extracted'])} files.")


if __name__ == "__main__":
    main()
