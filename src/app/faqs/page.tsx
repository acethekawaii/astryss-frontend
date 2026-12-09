import { Metadata } from "next";
import Image from "next/image";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type FaqEntry = { id: number; question: string; answer: string };

const FAQS: FaqEntry[] = [
  {
    id: 1,
    question: "Are the posts actually anonymous?",
    answer: "Yes, your posts are genuinely anonymous. Even our developers remain unaware of your true identity. Unless you type one."
  },
  {
    id: 2,
    question: "Will the person I wrote this about know it's for them?",
    answer: "Only if you tell them. Astryss doesn't snitch.",
  },
  {
    id: 3,
    question: "I cried while writing an entry, and I would like to file charges. Help?",
    answer: "Heh.",
  },
  {
    id: 4,
    question: "Can I create NSFW content in Stardust?",
    answer: "Yes. Stardust is unmoderated, including NSFW. It will not stop you.",
  },
  {
    id: 5,
    question: "Should I use it?",
    answer: "If you want.",
  }
]

export const metadata: Metadata = {
  title: "FAQ's - astryss*",
  description: "Questions people actually ask about astryss*, and a few they do not.",
  keywords: ["Astryss FAQ's", "anonymous sharing", "freedom wall", "star themed website"]
};

export default function Home() {
  return (
    <main className="main-container pt-12 md:pt-20">
      <div className="mx-auto mt-8 w-full max-w-[760px]">
        <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 md:gap-x-5">
          <Image
            src="/assets/astryss-quote.svg"
            alt=""
            aria-hidden
            width={560}
            height={440}
            draggable={false}
            className="w-16 -rotate-6 select-none md:w-24"
          />
          <h1 className="text-5xl font-black">FAQ&apos;s</h1>
          <p className="col-start-2 mt-2 opacity-50">Yes, somehow we do have Frequently Asked Questions.</p>
        </header>

        <Accordion className="mt-8 w-full space-y-4">
          {FAQS.map((faq) => (
            <AccordionItem key={faq.id} value={`faq-${faq.id}`} className="w-full">
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </main>
  )
}
