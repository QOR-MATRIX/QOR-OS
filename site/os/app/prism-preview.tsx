// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"use client";
import { useRef, useState } from "react";
import { useAurora } from "./use-aurora";
import Image from "next/image";
import Link from "next/link";

const apps = [
    { id: "tour", label: "Try Prism", icon: "✦" },
    { id: "files", label: "Sample files", icon: "▱" },
    { id: "theme", label: "Appearance", icon: "◐" },
] as const;
const themes = ["Violet", "Glacier", "Ember"] as const;

export default function PrismPreview() {
    const [view, setView] = useState<(typeof apps)[number]["id"]>("tour");
    const [theme, setTheme] = useState<(typeof themes)[number]>("Violet");
    const [capture, setCapture] = useState(false);
    const [file, setFile] = useState(false);
    const [motion, setMotion] = useState(true);
    const surface = useAurora(motion);
    const controls = useRef<HTMLElement>(null);
    const active = apps.find((app) => app.id === view)!;
    return (
        <figure ref={surface} id="prism-preview" className="prism-preview" data-theme={theme.toLowerCase()} data-motion={motion}
            aria-label="Interactive Prism browser preview">
            <div className="prism-wall" aria-hidden="true"><div className="aurora-field" /></div>
            <div className="prism-bar">
                <strong><span aria-hidden="true">◇</span> Prism Desktop</strong>
                <button type="button" aria-pressed={!motion} onClick={() => setMotion(!motion)}>Pause motion</button>
            </div>
            <div className="prism-window" id="prism-window" role="tabpanel" aria-labelledby={"prism-tab-" + view} tabIndex={0}>
                <div className="prism-title"><span aria-hidden="true">● ● ●</span>{active.label}</div>
                {view === "tour" && (capture
                    ? <div className="prism-archive"><Image src="/media/desktop.webp" alt="Archived Prism simulator showing the music player, glass windows and app shelf" width={1924} height={1055} unoptimized /><button className="prism-option" type="button" onClick={() => setCapture(false)}>Back to preview</button></div>
                    : <div className="prism-welcome"><div className="archive-band" aria-hidden="true" />
                        <Image src="/media/qor-mark.png" alt="" width={56} height={56} unoptimized />
                        <div><p className="prism-kicker">PRISM / FIRST LOOK</p><p className="prism-welcome-title">Welcome to Prism.</p><p>Open a sample file or change the wallpaper using the Shelf.</p></div>
                        <button className="prism-option prism-capture-button" type="button" onClick={() => setCapture(true)}>See the archived desktop capture <span aria-hidden="true">↗</span></button>
                    </div>)}
                {view === "files" && <div className="prism-panel">
                    <p className="prism-kicker">HOME / DOCUMENTS</p>
                    <button className="prism-option" type="button" aria-expanded={file} onClick={() => setFile(!file)}>▱ &nbsp; Welcome to Prism.txt</button>
                    {file && <div className="prism-document"><strong>Welcome to Prism.</strong><p>Use the Shelf to open a sample file or try a different wallpaper. These examples run in this page and do not access your device files.</p></div>}
                </div>}
                {view === "theme" && <div className="prism-panel">
                    <p className="prism-kicker">PERSONALIZATION / WALLPAPER</p>
                    <p>Pick a color for this preview.</p>
                    <div className="prism-options">{themes.map((name) => <button className="prism-option" data-swatch={name.toLowerCase()} key={name} type="button" aria-pressed={theme === name} onClick={() => setTheme(name)}>{name}</button>)}</div>
                </div>}
            </div>
            <div className="prism-shelf">
                <nav ref={controls} role="tablist" aria-label="Prism preview apps" onKeyDown={(event) => {
                    const index = apps.findIndex((app) => app.id === view);
                    const length = apps.length;
                    const next = event.key === "ArrowRight" ? (index + 1) % length :
                        event.key === "ArrowLeft" ? (index + length - 1) % length :
                        event.key === "Home" ? 0 : event.key === "End" ? length - 1 : -1;
                    if (next < 0) return;
                    event.preventDefault();
                    setView(apps[next].id);
                    controls.current?.querySelectorAll("button")[next]?.focus();
                }}>
                    {apps.map(({id, label, icon}) => <button key={id} type="button" role="tab" id={"prism-tab-" + id}
                        aria-selected={view === id} aria-controls="prism-window" tabIndex={view === id ? 0 : -1}
                        onClick={() => setView(id)}><span aria-hidden="true">{icon}</span>{label}</button>)}
                </nav>
                <nav aria-label="QOR OS Shelf">
                    <Link href="/download"><span aria-hidden="true">↓</span>Downloads</Link>
                    <Link href="/docs"><span aria-hidden="true">≡</span>Docs</Link>
                    <Link href="/news"><span aria-hidden="true">◈</span>What’s New</Link>
                </nav>
            </div>
            <figcaption>Interactive browser preview <span>Not a VM or installer</span></figcaption>
        </figure>
    );
}
