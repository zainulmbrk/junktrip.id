"use client";

import { useState, useEffect } from "react";
import {
  Search,
  MessageSquare,
  CalendarCheck,
  Car,
  HelpCircle,
} from "lucide-react";
import { client } from "@/sanity/lib/client";
import { HowToOrderProps } from "@/lib/type";

const iconMap: Record<string, any> = {
  Search,
  MessageSquare,
  CalendarCheck,
  Car,
};

export default function HowToOrderPage() {
  const [steps, setSteps] = useState<HowToOrderProps[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSteps() {
      try {
        const query = `*[_type == "howToOrder"] | order(stepNumber asc) {
          _id,
          stepNumber,
          title,
          description,
          icon
        }`;
        const data = await client.fetch<HowToOrderProps[]>(query);
        setSteps(data);
      } catch (err) {
        console.error("Gagal mengambil Cara Pemesanan:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSteps();
  }, []);

  return (
    <div className="pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-slate-900 mb-3">
            Panduan Cara Pemesanan
          </h1>
          <p className="text-slate-600">Proses pemesanan cepat dan mudah.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-40 bg-slate-200 animate-pulse rounded-2xl"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {steps.map((step) => {
              const IconComponent =
                (step.icon && iconMap[step.icon]) || HelpCircle;
              return (
                <div
                  key={step._id}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-start"
                >
                  <div className="p-3 bg-blue-50 text-blue-900 rounded-xl mb-4">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {step.stepNumber ? `${step.stepNumber}. ` : ""}
                    {step.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
