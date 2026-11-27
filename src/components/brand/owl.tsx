import Image from "next/image";

export function Owl({ className = "h-40 w-40" }: { className?: string }) {
  return (
    <Image
      src="/mascot/owl.svg"
      alt=""
      width={160}
      height={160}
      className={className}
      priority
    />
  );
}

export function Wordmark({ onDark = false }: { onDark?: boolean }) {
  const primary = onDark ? "text-white" : "text-purple";

  return (
    <p className="text-center text-3xl font-extrabold tracking-tight">
      <span className={primary}>Chinka</span>
      <span className="text-sunshine">Maths</span>
      <span className={primary}>Steps</span>
    </p>
  );
}
