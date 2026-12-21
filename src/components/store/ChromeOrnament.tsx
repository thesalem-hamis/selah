type ChromeVariant = "heart" | "star" | "chrome1" | "chrome3" | "cutout";

interface ChromeOrnamentProps {
  variant: ChromeVariant;
  className?: string;
}

const sources: Record<ChromeVariant, string> = {
  heart: "/chrome5.png",
  star: "/chrome2.png",
  chrome1: "/chrome1.png",
  chrome3: "/chrome3.png",
  cutout: "/chrome-cutout.png",
};

export function ChromeOrnament({ variant, className = "" }: ChromeOrnamentProps) {
  return (
    <img
      src={sources[variant]}
      className={`chrome-ornament ${className}`}
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
    />
  );
}