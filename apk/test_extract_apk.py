import hashlib
import io
import os
from pathlib import Path
import stat
import tempfile
import unittest
import zipfile

from extract_apk import create_report


class ExtractApkTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(os.path.realpath(self.temp.name))
        self.apk = self.root / "fixture.apk"
        self.out = self.root / "output"

    def write_archive(self, entries):
        with zipfile.ZipFile(self.apk, "w", zipfile.ZIP_DEFLATED) as archive:
            for name, data in entries:
                archive.writestr(name, data)

    def test_inventory_and_extract_outer_and_nested(self):
        nested = io.BytesIO()
        with zipfile.ZipFile(nested, "w") as archive:
            archive.writestr("assets/game_tip.txt", b"Synthetic test tip")
            archive.writestr("assets/private.cfg", b"ignored synthetic configuration")
        self.write_archive([
            ("assets/images/sample.png", b"synthetic media bytes"),
            ("assets/strings.zip", nested.getvalue()),
            ("classes.dex", b"ignored synthetic code"),
        ])
        report = create_report(self.apk, self.out, nested="assets/strings.zip", extract=True)
        self.assertEqual(report["apk_sha256"], hashlib.sha256(self.apk.read_bytes()).hexdigest())
        self.assertEqual(report["apk_zip"]["entries"], 3)
        self.assertEqual(report["nested_zip"]["entries"], 2)
        self.assertEqual(
            {entry["path"] for entry in report["extracted"]},
            {"apk_resources/assets/images/sample.png", "nested_resources/assets/game_tip.txt"},
        )
        for entry in report["extracted"]:
            self.assertEqual(hashlib.sha256((self.out / entry["path"]).read_bytes()).hexdigest(), entry["sha256"])
        with self.assertRaisesRegex(ValueError, "must be new"):
            create_report(self.apk, self.out)

    def test_inventory_only(self):
        self.write_archive([("res/sample.png", b"synthetic media bytes")])
        report = create_report(self.apk, self.out)
        self.assertEqual(report["extracted"], [])
        self.assertEqual(list(self.out.iterdir()), [self.out / "inventory.json"])

    def test_rejects_traversal_and_windows_alias(self):
        for name in ("../sample.png", "assets\\sample.png", "assets/CON.txt", "assets/file:stream"):
            with self.subTest(name=name):
                archive_name = name.replace("\\", "/")
                self.write_archive([(archive_name, b"x")])
                if archive_name != name:
                    # zipfile normalizes writer paths on Windows. Preserve the test name on disk.
                    archive_bytes = self.apk.read_bytes()
                    self.apk.write_bytes(archive_bytes.replace(archive_name.encode(), name.encode()))
                with self.assertRaisesRegex(ValueError, "Unsafe ZIP path"):
                    create_report(self.apk, self.out, extract=True)
                self.assertFalse(self.out.exists())

    def test_blocks_symlink_and_case_collision(self):
        link = zipfile.ZipInfo("assets/sample.png")
        link.create_system = 3
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        for entries in ([(link, b"../outside")], [("Assets/icon.png", b"a"), ("assets/icon.png", b"b")]):
            with self.subTest(entries=entries):
                self.write_archive(entries)
                with self.assertRaises(ValueError):
                    create_report(self.apk, self.out, extract=True)
                self.assertFalse(self.out.exists())

    def test_rejects_high_expansion_ratio(self):
        self.write_archive([("assets/sample.png", bytes(200_000))])
        with self.assertRaisesRegex(ValueError, "outside extraction limits"):
            create_report(self.apk, self.out, extract=True)
        self.assertFalse(self.out.exists())


if __name__ == "__main__":
    unittest.main()
