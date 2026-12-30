"""Focused contracts for npm empty-tree metadata; never reads a real prefix."""
import json
import os
from pathlib import Path
import runpy
import tempfile
import unittest


validate = runpy.run_path(str(Path(__file__).with_name("verify-prefix-recovery.py")))["require_empty_npm_tree"]


class EmptyNpmTreeTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="kujo-prefix-contract-")
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name).resolve()
        self.replica = self.root / "prefix"
        self.replica.mkdir()

    def test_empty_tree(self):
        validate("{}", self.replica)

    def test_owned_resolution_metadata(self):
        validate(json.dumps({"resolved": "file:prefix"}), self.replica)
        validate(json.dumps({"resolved": "file:" + str(self.replica)}), self.replica)

    def test_nonempty_and_unknown_metadata_rejected(self):
        for tree in [{"dependencies": {"unexpected": {"version": "1.0.0"}}},
                     {"dependencies": {}}, {"problems": ["missing"]}, {"name": "unexpected"}, []]:
            with self.subTest(tree=tree), self.assertRaises(ValueError):
                validate(json.dumps(tree), self.replica)

    def test_foreign_resolution_rejected(self):
        for resolved in ["file:../outside", "file:other-prefix", "https://example.invalid/prefix", None]:
            with self.subTest(resolved=resolved), self.assertRaises(ValueError):
                validate(json.dumps({"resolved": resolved}), self.replica)

    @unittest.skipIf(os.name == "nt", "Directory symlink creation requires Windows privileges")
    def test_alias_uses_npm_lexical_parent_resolution(self):
        alias = self.root / "alias"
        alias.symlink_to(self.root, target_is_directory=True)
        spelled_replica = alias / "prefix"
        resolved = "file:" + os.path.relpath(self.replica, spelled_replica.parent)
        validate(json.dumps({"resolved": resolved}), spelled_replica)


if __name__ == "__main__":
    unittest.main()
