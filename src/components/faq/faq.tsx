"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, ArrowRight } from "lucide-react";
import { client } from "@/sanity/lib/client";
import { FaqProps } from "@/lib/type";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";
import Link from "next/link";

export default function Faq() {
  const [faqs, setFaqs] = useState<FaqProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFaqs() {
      try {
        setLoading(true);
        const faqQuery = `*[_type == "faq"] | order(order asc) {
          _id,
          question,
          answer
        }`;
        const faqsData = await client.fetch<FaqProps[]>(faqQuery);
        setFaqs(faqsData);

        if (faqsData.length > 0) {
          setOpenFaq(faqsData[0]._id);
        }
      } catch (error) {
        console.error("Gagal mengambil data FAQ dari Sanity:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchFaqs();
  }, []);

  const toggleFaq = (id: string) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  const contactWaUrl = createWhatsAppLink({
    category: "Pertanyaan Umum",
    title: "Tanya CS Halaman FAQ",
  });

  return (
    <main className="pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header Section */}
        <div className="bg-primary text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent/20 text-accent flex items-center justify-center">
              <HelpCircle className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold tracking-widest text-accent uppercase">
              Pusat Bantuan
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Frequently Asked Questions (FAQ)
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Temukan jawaban lengkap atas pertanyaan yang paling sering
            ditanyakan mengenai sewa kendaraan dan paket wisata di Junktrip.id.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-16 rounded-2xl bg-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : (
            faqs.map((faq) => {
              const isOpen = openFaq === faq._id;
              return (
                <div
                  key={faq._id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:border-slate-300 transition-colors"
                >
                  <button
                    onClick={() => toggleFaq(faq._id)}
                    className="w-full text-left p-6 flex items-center justify-between gap-4 font-bold text-slate-900 hover:text-primary transition-colors"
                  >
                    <span className="text-base sm:text-lg">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${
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
                        <div className="px-6 pb-6 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

        {/* CTA Card Bottom */}
        <div className="bg-slate-100 rounded-2xl p-6 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h4 className="font-bold text-slate-900 text-base">
              Belum menemukan jawaban?
            </h4>
            <p className="text-xs text-slate-500">
              Tim kami siap membantu menjawab pertanyaan kamu secara langsung.
            </p>
          </div>
          <Link
            href={contactWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackWhatsAppClick("Pertanyaan Umum", "Tanya CS (Halaman FAQ)")
            }
            className="inline-flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary/90 text-white font-bold text-xs rounded-xl transition-all shrink-0"
          >
            <span>Hubungi via WA</span>
            <ArrowRight className="w-4 h-4 text-accent" />
          </Link>
        </div>
      </div>
    </main>
  );
}
