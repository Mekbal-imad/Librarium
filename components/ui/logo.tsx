import { cn } from "@/lib/utils";
import Image from "next/image";

export const Logo = ({ className }: { className?: string }) => {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Image
        src="/booknest.png"
        alt="BookNest Logo"
        width={32}
        height={32}
        className="h-10 w-10"
      />
      <span className="text-foreground text-lg font-semibold">Librarium</span>
    </div>
  );
};

export const LogoIcon = ({ className }: { className?: string }) => {
  return (
    <Image
      src="/booknest.png"
      alt="BookNest Logo"
      width={20}
      height={20}
      className={cn("size-5", className)}
    />
  );
};

export const LogoStroke = ({ className }: { className?: string }) => {
  return (
    <Image
      src="/booknest.png"
      alt="BookNest Logo"
      width={28}
      height={28}
      className={cn("size-7", className)}
    />
  );
};
