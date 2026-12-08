import { useState } from "react";

type Props = { src: string; alt: string; className?: string; priority?: boolean };

/** Image optimisée : lazy-loading + fond dégradé MINA si la photo est absente. */
export function Photo({ src, alt, className = "", priority = false }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#A5BCA7] via-[#52796F] to-[#173D32] ${className}`}
    >
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#173D32]/35 via-transparent to-transparent" />
    </div>
  );
}