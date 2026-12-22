import Image from "next/image";

// EkhoneIT logo. Light pages use the dark-text logo; dark mode (and onDark) the white-text one.
// Set the size with a height class, e.g. className="h-10".
const SIZE = { width: 960, height: 326 };

export default function Logo({ className = "h-10", onDark = false, priority = false }) {
  if (onDark) {
    return <Image src="/ekhoneit-logo-dark.png" alt="EkhoneIT" {...SIZE} priority={priority} className={`w-auto ${className}`} />;
  }
  return (
    <span className="inline-flex shrink-0">
      <Image src="/ekhoneit-logo.png" alt="EkhoneIT" {...SIZE} priority={priority} className={`w-auto dark:hidden ${className}`} />
      <Image src="/ekhoneit-logo-dark.png" alt="" aria-hidden="true" {...SIZE} priority={priority} className={`w-auto hidden dark:block ${className}`} />
    </span>
  );
}
