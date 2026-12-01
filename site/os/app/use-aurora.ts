// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"use client";
import { useEffect, useRef } from "react";

// Move a painted layer as the native wallpaper does. A static scene is the fallback.
export function useAurora(motion: boolean) {
    const surface = useRef<HTMLElement>(null);
    useEffect(() => {
        const el = surface.current;
        if (!el || !motion || !("IntersectionObserver" in window)) return;
        const staticMode = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
        let inView = false;
        let frame = 0;
        let x = 0;
        let y = 0;
        function sync() {
            if (!el) return;
            if (inView && !document.hidden && !staticMode.matches) {
                el.dataset.ambient = "running";
            } else {
                delete el.dataset.ambient;
                cancelAnimationFrame(frame);
                frame = 0;
            }
        }
        function point(clientX: number, clientY: number) {
            if (!el || el.dataset.ambient !== "running") return;
            x = clientX;
            y = clientY;
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                const bounds = el.getBoundingClientRect();
                const zone = (n: number) => n < 0.34 ? "start" : n > 0.66 ? "end" : "center";
                el.dataset.lightX = zone((x - bounds.left) / bounds.width);
                el.dataset.lightY = zone((y - bounds.top) / bounds.height);
            });
        }
        function pointer(event: PointerEvent) {
            if (event.isPrimary && (event.pointerType === "mouse" || event.type === "pointerdown"))
                point(event.clientX, event.clientY);
        }
        function focus(event: FocusEvent) {
            if (!(event.target instanceof HTMLElement)) return;
            const b = event.target.getBoundingClientRect();
            point(b.left + b.width / 2, b.top + b.height / 2);
        }
        const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            sync();
        });
        observer.observe(el);
        staticMode.addEventListener("change", sync);
        document.addEventListener("visibilitychange", sync);
        el.addEventListener("pointermove", pointer, { passive: true });
        el.addEventListener("pointerdown", pointer, { passive: true });
        el.addEventListener("focusin", focus);
        return () => {
            observer.disconnect();
            staticMode.removeEventListener("change", sync);
            document.removeEventListener("visibilitychange", sync);
            el.removeEventListener("pointermove", pointer);
            el.removeEventListener("pointerdown", pointer);
            el.removeEventListener("focusin", focus);
            cancelAnimationFrame(frame);
            delete el.dataset.ambient;
            delete el.dataset.lightX;
            delete el.dataset.lightY;
        };
    }, [motion]);
    return surface;
}
