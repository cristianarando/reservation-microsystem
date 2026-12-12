"use client";

import React, { useEffect, useRef, useState } from "react";

interface StaffAvatarProps {
  staff: {
    id?: string;
    displayName?: string | null;
    avatarUrl?: string | null;
  };
  className?: string;
  textClassName?: string;
}

/**
 * Extracts crisp two-letter initials after stripping common Spanish professional honorifics.
 */
function extractStaffInitials(displayName?: string | null): string {
  const cleaned = (displayName || "")
    .replace(/^(Dr\.|Dra\.|Lic\.|Ing\.)\s+/i, "")
    .trim();
  if (!cleaned) return "PR";
  const words = cleaned.split(/\s+/).slice(0, 2);
  const initials = words.map((w) => w[0]?.toUpperCase() || "").join("");
  return initials || cleaned.slice(0, 2).toUpperCase();
}

/**
 * Reusable staff portrait with automatic broken-image fallback to initials.
 */
export function StaffAvatar({
  staff,
  className = "w-full h-full object-cover rounded-full",
  textClassName = "text-xs text-zinc-700",
}: StaffAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const imgFailed = Boolean(staff?.avatarUrl && failedUrl === staff.avatarUrl);
  const imgLoaded = Boolean(staff?.avatarUrl && loadedUrl === staff.avatarUrl);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !staff?.avatarUrl) return;
    if (img.complete) {
      if (img.naturalWidth === 0) {
        const timer = setTimeout(() => setFailedUrl(staff.avatarUrl || null), 0);
        return () => clearTimeout(timer);
      }
      const timer = setTimeout(() => setLoadedUrl(staff.avatarUrl || null), 0);
      return () => clearTimeout(timer);
    }
  }, [staff?.avatarUrl]);

  const initials = extractStaffInitials(staff?.displayName);

  return (
    <div
      className={`relative rounded-full bg-zinc-200 overflow-hidden flex items-center justify-center font-bold select-none ${
        className.includes("w-") ? className.replace("object-cover", "") : "w-full h-full"
      }`}
    >
      <span
        aria-hidden={Boolean(staff?.avatarUrl && imgLoaded && !imgFailed)}
        className={`flex items-center justify-center w-full h-full ${textClassName}`}
      >
        {initials}
      </span>
      {staff?.avatarUrl && !imgFailed && (
        /* eslint-disable-next-line @next/next/no-img-element -- Dynamic staff avatar URL or base64 upload */
        <img
          ref={imgRef}
          src={staff.avatarUrl}
          alt={staff.displayName || "Profesional"}
          className={`absolute inset-0 w-full h-full object-cover rounded-full transition-opacity duration-150 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
          onLoad={() => setLoadedUrl(staff.avatarUrl || null)}
          onError={() => setFailedUrl(staff.avatarUrl || null)}
        />
      )}
    </div>
  );
}
