The current [private x86-64 VM record](/releases/66df3f7) is a development reference. No public image is available for a physical PC.

## Before an install
Make an independent backup and open files from it. Record the current boot device and recovery procedure. Keep the recovery medium separate. Only use an image and guide matched to the same release.

## Verify the media
Compare the full file size and SHA-256 with the release record. For a public build, verify its detached signature with the separately trusted release key before writing media. The historical VM digest has no public signature or download.

## The offline VM trial
The November 8 run used UEFI, an isolated virtual PC, the read-only ISO and one disposable 8 GiB virtual disk. Network and host drives were unavailable. The real install screen identified the target, required a separate erase acknowledgement and its full serial, then deployed the local bootc payload.

Choose Reboot, remove the ISO and check the installed root and boot ID. In the recorded run, welcome completion persisted across the next reboot. A newer 159-file builder handoff passed readback. The next run must compose its own installer, reject a wrong password, accept the created local user into visible Prism, verify keyboard and pointer input, and retain a home change after a second boot with the installation media removed.

## Bootable USB and recovery
Physical installation is unqualified. Keep existing system media intact. A future hardware guide must name the supported firmware, matching image writer, target identification, recovery boot and tested restoration steps. If an install fails, preserve the failed disk and use the independent recovery system.

## Upgrades
Account-free Standard updates, interrupted upgrades and rollback each need installed-system evidence. Keep a verified backup before an upgrade. An Ultimate activation or update failure must leave Standard usable.
