"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, FileText, AlertCircle, HelpCircle } from "lucide-react";
import Link from "next/link";
import { client } from "@/sanity/lib/client";
import { TermsProps } from "@/lib/type";

// Mapper Ikon Dinamis
const iconMap: Record<string, any> = {
  ShieldCheck,
  FileText,
  AlertCircle,
};

export default function TermsPage() {
  const [terms, setTerms] = useState<TermsProps[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTerms() {
      try {
        const query = `*[_type == "terms"] | order(order asc) {
          _id,
          title,
          icon,
          items,
          order
        }`;
        const data = await client.fetch<TermsProps[]>(query);
        setTerms(data);
      } catch (err) {
        console.error("Gagal mengambil Syarat & Ketentuan:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTerms();
  }, []);

  return (
    <div className="pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-blue-900 text-white rounded-2xl p-8 mb-8 shadow-lg">
          <div className="flex items-center space-x-3 mb-2">
            <ShieldCheck className="w-8 h-8 text-amber-400" />
            <h1 className="text-3xl font-bold">Syarat & Ketentuan Sewa</h1>
          </div>
          <p className="text-blue-100">
            Harap membaca ketentuan berikut sebelum melakukan pemesanan di
            Junktrip.id.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 space-y-8 text-slate-700">
          {loading ? (
            <div className="space-y-4">
              {[...Array(2)].map((_, i) => (
                <div
                  key={i}
                  className="h-32 bg-slate-100 animate-pulse rounded-xl"
                />
              ))}
            </div>
          ) : (
            terms.map((group) => {
              const IconComponent =
                (group.icon && iconMap[group.icon]) || FileText;
              return (
                <section key={group._id}>
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <IconComponent className="w-5 h-5 text-blue-600" />{" "}
                    {group.title}
                  </h2>
                  <ul className="list-disc pl-6 space-y-2">
                    {group.items?.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </section>
              );
            })
          )}
          <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
            <span className="text-sm text-slate-500">
              Ada pertanyaan terkait syarat sewa?
            </span>
            <Link
              href="https://wa.me/6287839761812"
              className="bg-accent hover:bg-accent/95  px-5 py-2.5 rounded-xl font-medium transition"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
