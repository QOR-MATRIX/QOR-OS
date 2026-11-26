// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"use client";
import { useRef, useState } from "react";
export default function Redeem({
    submit,
}: {
    submit: (code: string) => Promise<void>;
}) {
    const [code, setCode] = useState(""),
        [message, setMessage] = useState("");
    const pick = useRef(0),
        file = useRef<HTMLInputElement>(null);
    function clear() {
        ++pick.current;
        setCode("");
        if (file.current) file.current.value = "";
    }
    async function load(selected: File | undefined) {
        clear();
        const attempt = pick.current;
        if (!selected) return;
        if (selected.size > 512) {
            setMessage("Choose a small plain-text code file.");
            return;
        }
        try {
            const value = (await selected.text()).trim();
            if (attempt !== pick.current) return;
            if (!/^[!-~]{1,256}$/.test(value)) {
                setMessage("The file needs one printable code.");
                return;
            }
            setCode(value);
            setMessage("Code pending in this tab.");
        } catch {
            if (attempt === pick.current)
                setMessage("The selected file could not be read.");
        }
    }
    return (
        <details>
            <summary>Restore Ultimate or redeem a code</summary>
            <p>
                Existing owners can authorize a recognized PC from its device
                setup. New codes require one online QOR ID verification. Closing
                this tab discards a pending code.
            </p>
            <label>
                Activation code{" "}
                <input
                    type="password"
                    autoComplete="off"
                    maxLength={256}
                    value={code}
                    onChange={(e) => {
                        ++pick.current;
                        setCode(e.target.value);
                    }}
                />
            </label>
            <label>
                Import a code file{" "}
                <input
                    ref={file}
                    type="file"
                    accept=".txt,text/plain"
                    onChange={(e) => void load(e.target.files?.[0])}
                />
            </label>
            <p role="status">{message}</p>
            <button
                disabled={!code.trim()}
                onClick={async () => {
                    if (!navigator.onLine) {
                        setMessage("Offline. Code pending in this tab.");
                        return;
                    }
                    const value = code.trim();
                    clear();
                    setMessage("");
                    await submit(value);
                }}
            >
                Activate now
            </button>
            <button
                onClick={() => {
                    clear();
                    setMessage("Activation deferred. Continue with Standard.");
                }}
            >
                Finish later
            </button>
        </details>
    );
}
