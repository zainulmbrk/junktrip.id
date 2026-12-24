"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  ChevronDown,
  MessageSquareQuote,
  HelpCircle,
  ArrowRight,
} from "lucide-react";
import { urlFor } from "@/sanity/lib/client";
import { TestimonialProps, FaqProps } from "@/lib/type";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";
import Link from "next/link";

export default function ExtrasView({
  testimonials,
  faqs,
}: {
  testimonials: TestimonialProps[];
  faqs: FaqProps[];
}) {
  // FAQ pertama terbuka secara bawaan
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?._id ?? null);

  const toggleFaq = (id: string) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  const contactWaUrl = createWhatsAppLink({
    category: "Pertanyaan Umum",
    title: "Tanya Customer Service",
  });

  return (
    <section className="py-20 bg-muted/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        {/* ================= TESTIMONIAL SECTION ================= */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold tracking-widest text-secondary uppercase">
              Ulasan Pelanggan
            </h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
              Kata Mereka Tentang Junktrip
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((item, index) => {
              const avatarUrl = item.avatar
                ? urlFor(item.avatar).url()
                : "/placeholder-avatar.jpg";

              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-muted/30 rounded-3xl p-8 border border-muted relative flex flex-col justify-between"
                >
                  <div>
                    <MessageSquareQuote className="w-10 h-10 text-accent/60 mb-4" />

                    {/* Rating Stars */}
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: item.rating || 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-accent text-accent"
                        />
                      ))}
                    </div>

                    <p className="text-sm text-primary/80 leading-relaxed italic mb-6">
                      &quot;{item.review}&quot;
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-muted">
                    <div className="relative w-11 h-11 rounded-full overflow-hidden border border-secondary/30 bg-muted">
                      <Image
                        src={avatarUrl}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-primary">
                        {item.name}
                      </h4>
                      {item.role && (
                        <p className="text-xs text-muted-foreground">
                          {item.role}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ================= FAQ ACCORDION SECTION ================= */}
        <div className="bg-muted/20 rounded-3xl p-6 sm:p-12 border border-muted">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* FAQ Intro Left Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary text-accent flex items-center justify-center">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h2 className="text-xs font-bold tracking-widest text-secondary uppercase">
                Pertanyaan Umum
              </h2>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-primary leading-tight">
                Punya Pertanyaan Sebelum Berangkat?
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Kami merangkum beberapa hal yang paling sering ditanyakan
                pelanggan. Jika ada hal lain yang ingin dipastikan, langsung
                tanyakan via WA!
              </p>

              <div className="pt-2">
                <Link
                  href={contactWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick(
                      "Pertanyaan Umum",
                      "Tanya CS (Section FAQ)",
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary/90 text-white font-bold text-xs rounded-xl transition-all shadow-sm"
                >
                  <span>Tanya via WhatsApp</span>
                  <ArrowRight className="w-4 h-4 text-accent" />
                </Link>
              </div>
            </div>

            {/* FAQ Accordion Right Column */}
            <div className="lg:col-span-7 space-y-3">
              {faqs.map((faq) => {
                const isOpen = openFaq === faq._id;
                return (
                  <div
                    key={faq._id}
                    className="bg-background rounded-2xl border border-muted overflow-hidden transition-colors"
                  >
                    <button
                      onClick={() => toggleFaq(faq._id)}
                      className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-primary hover:text-secondary transition-colors"
                    >
                      <span className="text-sm sm:text-base">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-secondary shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-primary" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <div className="px-5 pb-5 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-muted/50 pt-3">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
