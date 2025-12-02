import { SignupForm } from "@/components/auth/signup-form";
import Image from "next/image";
import Link from "next/link";

export default function Page() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-6">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" aria-label="home" className="flex gap-2 items-center">
            <Image
              src="/booknest.png"
              alt="Your Image"
              height={100}
              width={100}
              className="h-15 z-10 w-full hidden dark:block object-contain"
            />
            <Image
              src="/booknest.png"
              alt="Your Image"
              height={100}
              width={100}
              className="h-15 z-10 w-full dark:hidden block object-contain"
            />
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <SignupForm />
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <Image
          src="/book-shelf.png"
          alt="Your Image"
          fill
          className="object-cover"
        />
      </div>
    </div>
  );
}
