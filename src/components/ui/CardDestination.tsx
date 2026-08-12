"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Star, Clock, MapPin, MessageCircle } from "lucide-react";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";
import { TourProps } from "@/lib/type";
import { urlFor } from "@/sanity/lib/client";
import Link from "next/link";

const CardDestination = (props: TourProps) => {
  const waUrl = createWhatsAppLink({
    category: "Wisata",
    title: props.title,
    price: `Rp ${props.price.toLocaleString("id-ID")}`,
    date: props.duration,
  });

  const slugValue =
    typeof props.slug === "object" ? props.slug.current : props.slug;
  const detailUrl = `/paket-wisata/${slugValue}`;

  const imageUrl =
    typeof props.image === "string"
      ? props.image
      : props.image
        ? urlFor(props.image).url()
        : "/placeholder-tour.jpg";

  return (
    <motion.div
      key={props.id || props._id || props.title}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-background rounded-3xl overflow-hidden border border-muted shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
    >
      {/* IMAGE CONTAINER */}
      <Link
        href={detailUrl}
        className="relative h-60 w-full overflow-hidden block"
      >
        <Image
          src={imageUrl}
          alt={props.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent opacity-60" />

        {/* BADGE */}
        {props.badge && (
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-primary/80 backdrop-blur-md text-white text-xs font-bold rounded-full">
              {props.badge}
            </span>
          </div>
        )}

        {/* RATING */}
        {props.rating && (
          <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 text-xs font-bold text-primary shadow-sm">
            <Star className="w-3.5 h-3.5 fill-accent text-accent" />
            <span>{props.rating}</span>
          </div>
        )}

        {/* LOCATION */}
        <div className="absolute bottom-3 left-4 flex items-center gap-1 text-white text-xs font-medium">
          <MapPin className="w-3.5 h-3.5 text-accent" />
          <span>{props.location}</span>
        </div>
      </Link>

      {/* CONTENT */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-black text-secondary mb-2">
            <Clock className="w-5 h-5" />
            <span>{props.duration}</span>
          </div>

          <h3 className="text-xl font-bold text-primary group-hover:text-secondary transition-colors line-clamp-2">
            {props.title}
          </h3>
        </div>

        {/* PRICE & ACTION */}
        <div className="pt-4 border-t border-muted flex items-center justify-between gap-2">
          <div>
            <span className="text-xs text-muted-foreground block">
              Mulai dari
            </span>
            <span className="text-lg font-extrabold text-primary">
              Rp {props.price.toLocaleString("id-ID")}
            </span>
          </div>

          <Link
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick("Wisata", props.title)}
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

export default CardDestination;
