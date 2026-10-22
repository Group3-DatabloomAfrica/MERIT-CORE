import React from "react";
import { Link } from "react-router-dom";

/**
 * Official MERIT CORE Logo Component
 *
 * Props:
 * - variant: "full" | "white" | "mark"
 * - height: number (default 36)
 * - className: string
 * - href: string (default "/")
 */
export default function Logo({
  variant = "full",
  height = 36,
  className = "",
  href = "/",
}) {
  const imageSrc = "/MERIT-cropped.png";

  const imgElement = (
    <img
      src={imageSrc}
      alt="MERIT CORE Logo"
      style={{
        height: `${height}px`,
        width: "auto",
        display: "inline-block",
        verticalAlign: "middle",
        objectFit: "contain",
      }}
      className={className}
    />
  );

  if (href) {
    return (
      <Link
        to={href}
        style={{
          display: "inline-flex",
          alignItems: "center",
          textDecoration: "none",
          lineHeight: 1,
        }}
        aria-label="MERIT CORE Home"
      >
        {imgElement}
      </Link>
    );
  }

  return imgElement;
}
