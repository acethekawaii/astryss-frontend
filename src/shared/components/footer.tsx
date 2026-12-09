"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SiFacebook, SiX } from "@icons-pack/react-simple-icons";

import { getEntries } from "@/app/entries/api/entries.api";
import { buttonVariants } from "@/components/ui/button";

function useReleasedTotal() {
  const { data } = useQuery({
    queryKey: ["entries", "release", "total"],
    queryFn: () => getEntries(1, undefined, "release"),
    staleTime: 60_000,
  });
  const total = data?.meta.total;
  return typeof total === "number" ? total : null;
}

function releasedCountLine(total: number) {
  const count = total.toLocaleString("en-US");
  return total === 1 ? `${count} message is already up.` : `${count} messages are already up.`;
}

export default function Footer() {
  const releasedTotal = useReleasedTotal();

  return (
    <footer className="bg-accent mt-12 md:mt-54">
      <div className="main-container md:pt-40 py-6 w-full  relative ">
        <div className="md:absolute md:-top-36 md:left-1/2 md:-translate-x-1/2 inline-block border-accent border-4 bg-main px-8 py-8 space-y-5">
          <h1 className="md:text-6xl font-black">Ready to share?</h1>
          <p className="leading-relaxed opacity-75">
            Write it if you need it out of your head.
            {releasedTotal !== null ? ` ${releasedCountLine(releasedTotal)} ` : " "}
            Someone else might read yours later.
          </p>
          <Link
            href="/release"
            className={buttonVariants({ variant: "neutral", className: "cursor-pointer" })}
          >
            Release
            <ArrowRight />
          </Link>
        </div>

        <div className="mt-12 pt-12 border-t-4 border-main mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl text-main">astryss*</h1>

            <div className="flex gap-2">
              <SiX className="size-8 text-main" aria-hidden />
              <Link href="https://www.facebook.com/acethekawaii" target="_blank" aria-label="astryss on Facebook">
                <SiFacebook className="size-8 text-main" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
        
        <p className="text-sm text-white opacity-50 text-center mt-8">Made with ✦ for everyone who needs to be heard</p>
      </div>
    </footer>
  )
}
