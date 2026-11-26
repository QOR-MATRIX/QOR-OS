// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import Link from "next/link";
import { lab, metadata as pageMeta } from "@/lib/public";
export const metadata = pageMeta(
    "/releases/66df3f7",
    "Graphical VM installation",
    "The private 8 November 2026 VM install and media-free reboot record.",
);
export default function RecordPage() {
    return (
        <section className="wrap paper narrow">
            <Link className="crumb" href="/download">
                ← Release archive
            </Link>
            <p className="eyebrow ink">EXPERIMENTAL RECORD</p>
            <h1>Graphical VM installation</h1>
            <p className="standfirst">
                The installer rebooted from an offline bootc installation.
                First-run welcome completion survived a second installed boot.
            </p>
            <dl className="facts">
                {Object.entries({
                    "Build revision": lab.revision,
                    Recorded: lab.date,
                    Channel: lab.channel,
                    Architecture: lab.architecture,
                    "Image size": "3,601,670,144 bytes",
                    "Requirements in this run":
                        "Disposable 8 GiB virtual disk; offline Fedora bootc payload; private UEFI firmware state.",
                    "Tested hardware":
                        "QEMU virtual PC. Physical PCs unverified.",
                    "Public version / signature":
                        "No released version or published signature.",
                }).map(([k, v]) => (
                    <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                    </div>
                ))}
            </dl>
            <h2>Integrity record</h2>
            <code className="digest">{lab.sha256}</code>
            <p>
                For an authorized copy of this historical ISO, compare the
                complete SHA-256 using <code>sha256sum image.iso</code> or{" "}
                <code>Get-FileHash image.iso</code>. Public release verification
                also requires a trusted signing key and detached signature.
            </p>
            <h2>Changes and limits</h2>
            <p>
                The real Reboot button passed after bootc mount cleanup was
                isolated. Three VM phases exited successfully with distinct boot
                IDs. Welcome used a locked lab account. Authenticated device
                Prism, bare metal and system rollback remain open.
            </p>
            <Link href="/install">Install and recovery notes →</Link>
        </section>
    );
}
