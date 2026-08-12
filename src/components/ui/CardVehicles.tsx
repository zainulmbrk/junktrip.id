"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Gauge, Check, MessageCircle, ArmchairIcon } from "lucide-react";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";
import Link from "next/link";
import { CarProps } from "@/lib/type";

type Props = CarProps;

const CardVehicles = (props: Props) => {
  const waUrl = createWhatsAppLink({
    category: "Sewa Mobil",
    title: props.title,
    price: `Rp ${props.pricePerDay.toLocaleString("id-ID")}/hari`,
  });

  return (
    <motion.div
      key={props._id || props.id || props.title}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-background rounded-3xl overflow-hidden border border-muted shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
    >
      {/* IMAGE CONTAINER */}
      <div className="relative h-56 w-full overflow-hidden bg-muted/20">
        <Image
          src={props.image}
          alt={props.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* BRAND BADGE */}
        {props.brand && (
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-primary/80 backdrop-blur-md text-white text-xs font-bold rounded-full">
              {props.brand}
            </span>
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-primary group-hover:text-secondary transition-colors">
            {props.title}
          </h3>

          {/* SPECIFICATIONS */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            {Boolean(props.seats) && (
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-muted/40 p-2.5 rounded-xl">
                <ArmchairIcon className="w-4 h-4 text-secondary" />
                <span>{props.seats} Kursi</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-muted/40 p-2.5 rounded-xl">
              <Gauge className="w-4 h-4 text-secondary" />
              <span>{props.transmission}</span>
            </div>
          </div>

          {/* FEATURES LIST */}
          {props.features && props.features.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {props.features.map((feat, fIdx) => (
                <div
                  key={fIdx}
                  className="flex items-center gap-2 text-xs text-primary/80 font-medium"
                >
                  <Check className="w-3.5 h-3.5 text-accent shrink-0" />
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
            onClick={() => trackWhatsAppClick("Sewa Mobil", props.title)}
            className="flex gap-2 py-2.5 px-3 bg-accent hover:bg-accent-hover text-primary font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Pesan WA</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default CardVehicles;
