import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

import { ArrowRight } from "lucide-react";
import * as motion from "motion/react-client"; 
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

import Timeline from "@/app/components/timeline";
import StardustFeature from "@/app/components/stardust-feature";
import SiteVisits from "@/app/site-stats/components/site-visits";
import RandomLetterSwapForward from "@/components/fancy/text/random-letter-swap-forward-anim";
import HeroAstronaut from "@/app/components/hero-astronaut";

export const metadata: Metadata = {
  title: "Home - astryss*",
  description: "An anonymous wall. Write something and leave it there. No account.",
  keywords: ["astryss", "anonymous sharing", "freedom wall philippines app", "star themed website", "space themed website", "anonymous freedom wall website", "anonywall", "acethekawaii"]
};

export default function Home() {
  return (
    <main>
      <section className="main-container mt-24 md:mt-32">
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
          className="inline-flex items-center gap-2 bg-accent text-main px-6 py-4 rotate-4 hover:rotate-0"
        >
          <Image src="/assets/star-icon.png" alt="" width={32} height={32} className="size-8 -my-1" />
          Version 2.2
        </motion.div>

        <div className="md:flex items-center">
          <div className="w-full md:w-1/2">
            <motion.h1
              className="text-6xl md:text-9xl mt-6 text-accent font-black"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.30, ease: "easeOut" }}
            >
              <RandomLetterSwapForward label="astryss*" reverse={true} />
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.45, ease: "easeOut" }}
            >
              <Card className="bg-main mt-6 md:mt-12">
                <CardContent className="leading-relaxed">
                  For the things you've always wanted to say but never did.
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.p 
              className="mt-6 md:mt-12 leading-relaxed"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.60 }}
            >
              Astryss is a place to anonymously share your thoughts, feelings, and unsent messages. Write your own, read what others left behind, or place a pixel on Stardust, a canvas everyone draws on together.
            </motion.p>

            <motion.div
              className="mt-6 md:mt-12 flex gap-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.75, ease: "easeOut" }}
            >
              <Link
                href="/release"
                className={buttonVariants({ className: "px-8 py-6 cursor-pointer" })}
              >
                Release
                <ArrowRight />
              </Link>
              <Link
                href="/entries"
                className={buttonVariants({ variant: "neutral", className: "px-8 py-6 cursor-pointer" })}
              >
                Read Others
              </Link>
            </motion.div> 

            <motion.p 
              className="mt-6 text-sm text-text-600 font-medium tracking-wide flex items-center justify-center md:justify-start text-center md:text-left gap-2"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.90 }}
            >
              Always anonymous, no accounts required. Always free. No ads.
            </motion.p>
          </div>

          {/* On phones he spans the screen, out past the container's padding. */}
          <div className="-mx-4 mt-4 flex justify-center md:mx-0 md:mt-0 md:w-2/3">
            {/* The artboard is mostly transparent margin around him, so the box is sized for the
                whole canvas; it sits in its own column and overlaps nothing clickable. */}
            <motion.div
              className="w-full max-w-150"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.90, ease: "easeOut" }}
            >
              <HeroAstronaut />
            </motion.div>
          </div>
        </div>
      </section>

      <SiteVisits className="main-container mt-12 md:mt-16" />

      <StardustFeature />

      <Timeline />
    </main>
  );
}
