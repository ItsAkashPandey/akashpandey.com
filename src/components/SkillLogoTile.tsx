import ImageWithSkeleton from "@/components/ImageWithSkeleton";
import { cn } from "@/lib/utils";

export default function SkillLogoTile({
  logo,
  name,
  className,
  imageClassName,
}: {
  logo: string;
  name: string;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <span
      className={cn(
        "relative isolate grid shrink-0 place-items-center rounded-md",
        className,
      )}
    >
      <ImageWithSkeleton
        src={logo}
        alt=""
        width={128}
        height={96}
        sizes="96px"
        // Lazy: an eager image makes React add a preload link for it, and a
        // dozen logo preloads would compete with the hero photo.
        loading="lazy"
        containerClassName="h-full w-full"
        skeletonClassName="bg-muted/55"
        className={cn(
          "h-full w-full object-contain p-1 transition-transform duration-300 ease-[var(--ease)] group-hover/tool:-translate-y-0.5 group-hover/tool:scale-[1.04]",
          imageClassName,
        )}
      />
    </span>
  );
}
