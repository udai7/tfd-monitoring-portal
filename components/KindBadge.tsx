import { getFileKindAccent } from "@/lib/file-kind-accent";
import { cn } from "@/lib/utils";

export function KindBadge({ kind }: { kind: string }) {
  const tone = getFileKindAccent(kind);
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        tone.badge,
      )}
    >
      {kind}
    </span>
  );
}