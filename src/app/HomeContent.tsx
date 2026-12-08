
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import homeContent from "./home-content";
import { r2Asset } from "@/lib/assets";

export default function HomeContent() {
  const [html, setHtml] = useState("");
  const router = useRouter();


useEffect(() => {
  const updatedHtml = homeContent
    .replace(
      /assets\/([^"' ]+)/g,
      (_, filename: string) => r2Asset(filename)
    )
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

  setHtml(updatedHtml);

  let active = true;

  import("aos")
    .then((module) => {
      if (!active) return;

      module.default.init({
        duration: 750,
        once: true,
        offset: 70,
      });

      module.default.refreshHard();
    })
    .catch(() => {
      // Halaman tetap berjalan jika animasi gagal dimuat.
    });

  return () => {
    active = false;
  };
}, []);


  // PROTEKSI NAVIGASI FITUR BERANDA
  useEffect(() => {
    const container = document.querySelector(
      ".lintas-home-content"
    );

    if (!container) return;

    const handleFeatureClick = async (event: Event) => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const link = target.closest("a");

      if (!(link instanceof HTMLAnchorElement)) return;

      const url = new URL(link.href, window.location.origin);

      // Hanya melindungi navigasi fitur LINTAS
      const protectedPaths = [
        "/statistika",
        "/persebaran",
        "/pemodelan-3d",
      ];

      const destination = protectedPaths.find(
        (path) =>
          url.pathname === path ||
          url.pathname.startsWith(path + "/")
      );

      if (!destination) return;

      // Biarkan link eksternal atau domain lain berjalan normal
      if (url.origin !== window.location.origin) return;

      event.preventDefault();

      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok && data.authenticated === true) {
          router.push(url.pathname + url.search + url.hash);
          return;
        }

        router.push(
          `/login?redirect=${encodeURIComponent(
            url.pathname + url.search + url.hash
          )}`
        );
      } catch {
        router.push(
          `/login?redirect=${encodeURIComponent(
            url.pathname + url.search + url.hash
          )}`
        );
      }
    };

    container.addEventListener("click", handleFeatureClick);

    return () => {
      container.removeEventListener(
        "click",
        handleFeatureClick
      );
    };
  }, [html, router]);

  if (!html) return null;

  return (
    <div
      className="lintas-home-content"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
