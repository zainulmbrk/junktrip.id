"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Gauge, MessageCircle, ShieldCheck } from "lucide-react";
import { MotorbikeProps } from "@/lib/type";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";
import { urlFor } from "@/sanity/lib/client";

type Props = MotorbikeProps;

const CardMotorbike = (props: Props) => {
  const waUrl = createWhatsAppLink({
    category: "Sewa Motor",
    title: props.title,
    price: `Rp ${props.pricePerDay.toLocaleString("id-ID")}/hari`,
  });

  // Handle URL image based on whether it's a string or an object from Sanity
  const imageUrl =
    typeof props.image === "string"
      ? props.image
      : props.image
        ? urlFor(props.image).url()
        : "/placeholder-motor.jpg";

  return (
    <motion.div
      key={props._id || props.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-background rounded-3xl overflow-hidden border border-muted shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
    >
      {/* IMAGE CONTAINER */}
      <div className="relative h-56 w-full overflow-hidden bg-muted/20">
        <Image
          src={imageUrl}
          alt={props.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* BRAND BADGE */}
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-primary/80 backdrop-blur-md text-white text-xs font-bold rounded-full">
            {props.brand || "Motor"}
          </span>
        </div>
      </div>

      {/* CONTENT */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-primary group-hover:text-secondary transition-colors">
            {props.title}
          </h3>

          {/* SPECIFICATIONS */}
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-muted/40 p-2.5 rounded-xl w-fit">
            <Gauge className="w-4 h-4 text-secondary" />
            <span>Transmisi {props.transmission}</span>
          </div>

          {/* FEATURES LIST */}
          {props.features && props.features.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {props.features.map((feat, fIdx) => (
                <div
                  key={fIdx}
                  className="flex items-center gap-2 text-xs text-primary/80 font-medium"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PRICE & ACTION */}
        <div className="pt-4 border-t border-muted flex items-center justify-between gap-2">
          <div>
            <span className="text-xs text-muted-foreground block">
              Sewa / Hari
            </span>
            <span className="text-lg font-extrabold text-primary">
              Rp {props.pricePerDay.toLocaleString("id-ID")}
            </span>
          </div>

          <Link
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick("Sewa Motor", props.title)}
            className="inline-flex items-center gap-2 px-3 py-2.5 bg-accent hover:bg-accent-hover text-primary font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Pesan WA</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default CardMotorbike;
