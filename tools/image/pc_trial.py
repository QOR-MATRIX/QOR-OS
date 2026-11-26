# SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"""User-invoked Linux hardware checks. A successful exit requires the specific observation."""
import io
import math
import os
from pathlib import Path
import selectors
import stat
import struct
import subprocess
import sys
import time
import wave


def carrier(root):
    for interface in root.iterdir():
        if interface.name != "lo" and (interface / "device").exists():
            try:
                if (interface / "operstate").read_text().strip() == "up" and (interface / "carrier").read_text().strip() == "1":
                    return True
            except OSError:
                continue
    return False


def tone():
    stream = io.BytesIO()
    with wave.open(stream, "wb") as wav:
        wav.setparams((1, 2, 24000, 0, "NONE", ""))
        wav.writeframes(b"".join(struct.pack("<h", int(1200 * math.sin(2 * math.pi * 440 * i / 24000)))
                                 for i in range(12000)))
    return subprocess.run(["/usr/bin/aplay", "-q", "-"], input=stream.getvalue(), stdout=subprocess.DEVNULL,
                          stderr=subprocess.DEVNULL, timeout=4, check=False).returncode == 0


def button_press(packet):
    if len(packet) != 8:
        return False
    _, value, kind, _ = struct.unpack("=IhBB", packet)
    return kind == 1 and value == 1  # Exclude startup snapshots, axes and release.


def controller():
    fd = os.open("/dev/input/js0", os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW)
    try:
        node = os.fstat(fd)
        if not stat.S_ISCHR(node.st_mode) or (os.major(node.st_rdev), os.minor(node.st_rdev)) != (13, 0):
            return False
        end = time.monotonic() + 6
        with selectors.DefaultSelector() as poll:
            poll.register(fd, selectors.EVENT_READ)
            while time.monotonic() < end and poll.select(max(0, end - time.monotonic())):
                event = os.read(fd, 8)
                if not event:
                    return False
                if button_press(event):
                    return True
        return False
    finally:
        os.close(fd)


if __name__ == "__main__":
    checks = {"network": lambda: carrier(Path("/sys/class/net")), "audio": tone, "controller": controller}
    try:
        ok = sys.platform == "linux" and len(sys.argv) == 2 and sys.argv[1] in checks and checks[sys.argv[1]]()
    except (OSError, ValueError, subprocess.SubprocessError):
        ok = False
    sys.exit(0 if ok else 1)
