# SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import io
from pathlib import Path
import struct
import sys
import tempfile
import unittest
from unittest.mock import patch
import wave

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools/image"))
import pc_trial
from vm_install_backend import layout_id, partition_layout


class TryThisPc(unittest.TestCase):
    def test_displayed_partition_extent_changes_the_confirmation(self):
        with tempfile.TemporaryDirectory() as root:
            base = Path(root)
            old = layout_id(partition_layout(base))
            part = base / "vda1"
            part.mkdir()
            for name, value in [("partition", "1"), ("start", "2048"), ("size", "8192")]:
                (part / name).write_text(value)
            self.assertEqual(partition_layout(base), [[1, 2048, 8192]])
            self.assertNotEqual(layout_id(partition_layout(base)), old)
            (part / "size").write_text("0")
            with self.assertRaises(ValueError):
                partition_layout(base)

    def test_controller_requires_a_new_press(self):
        event = lambda value, kind: struct.pack("=IhBB", 123, value, kind, 2)
        self.assertTrue(pc_trial.button_press(event(1, 1)))
        for data in (event(0, 1), event(1, 129), event(1, 2), b""):
            self.assertFalse(pc_trial.button_press(data))

    def test_network_requires_a_device_with_carrier(self):
        with tempfile.TemporaryDirectory() as root:
            iface = Path(root) / "net0"
            iface.mkdir()
            (iface / "operstate").write_text("up")
            (iface / "carrier").write_text("1")
            self.assertFalse(pc_trial.carrier(Path(root)))
            (iface / "device").mkdir()
            self.assertTrue(pc_trial.carrier(Path(root)))
            (iface / "carrier").write_text("0")
            self.assertFalse(pc_trial.carrier(Path(root)))

    def test_audio_attempt_uses_a_short_original_wave_and_requires_output_success(self):
        with patch.object(pc_trial.subprocess, "run") as output:
            output.return_value.returncode = 1
            self.assertFalse(pc_trial.tone())
            self.assertEqual(output.call_args.args[0], ["/usr/bin/aplay", "-q", "-"])
            with wave.open(io.BytesIO(output.call_args.kwargs["input"])) as wav:
                self.assertEqual((wav.getframerate(), wav.getnframes()), (24000, 12000))


if __name__ == "__main__":
    unittest.main()
