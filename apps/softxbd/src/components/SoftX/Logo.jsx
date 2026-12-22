// Company wordmark. Swap for an image here once the EkhoneIT logo file is ready.
export default function Logo({ className = "", onDark = false }) {
  return (
    <span className={`inline-flex items-baseline font-sans font-bold tracking-[-0.02em] leading-none text-[24px] ${className}`}>
      <span className={onDark ? "text-white" : "text-ink"}>Ekhone</span>
      <span className="text-brand">IT</span>
    </span>
  );
}
