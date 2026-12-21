"use client";

import { useEffect, useRef } from "react";

const COMMENT_MARKER = "Farminix";

export function SecurityGuard() {
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const siteUrl = window.location.origin;

    // Public single-line brand notice at top of Elements tree (no internal metadata)
    try {
      const firstNode = document.firstChild;
      const alreadyHasComment =
        firstNode?.nodeType === Node.COMMENT_NODE &&
        (firstNode.textContent || "").includes(COMMENT_MARKER);
      if (!alreadyHasComment) {
        document.insertBefore(
          document.createComment(` ${COMMENT_MARKER} — ${siteUrl} `),
          document.documentElement
        );
      }
    } catch {
      // Ignore DOM restriction edge cases
    }

    // Google / Facebook-style self-XSS Console notice with official site link
    try {
      console.log(
        "%cStop!",
        "color:#dc2626;font-size:44px;font-weight:800;-webkit-text-stroke:1px #141210;line-height:1.1;"
      );
      console.log(
        `%cThis browser feature is intended for developers. If someone told you to paste code here, it could compromise your account.\n%cOfficial site: ${siteUrl}`,
        "color:#141210;font-size:14px;font-weight:600;line-height:1.5;",
        "color:#4f1891;font-size:14px;font-weight:700;text-decoration:underline;line-height:1.6;"
      );
    } catch {
      // Ignore restricted console environments
    }
  }, []);

  return null;
}
