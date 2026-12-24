"use client";

import { useState } from "react";
import { Phone, Mail, MapPin, Clock, Send, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import CatalogHeader from "@/components/ui/CatalogHeader";
import { createWhatsAppLink, trackWhatsAppClick } from "@/lib/whatsapp";
import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";

export default function ContactComponent() {
  // Alamat, nomor, email, dan jam operasional diatur di Dashboard → Pengaturan Situs
  const site = useSiteSettings();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    service: "Paket Wisata",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Log event to Google Analytics
    trackWhatsAppClick(formData.service, `Form Kontak - ${formData.name}`);

    // 2. Message detail format
    const customTitle = `${formData.name} (${formData.phone}) - ${formData.message}`;

    // 3. Create WhatsApp URL using centralized helper
    const waUrl = createWhatsAppLink({
      category: formData.service,
      title: customTitle,
    });

    // 4. Open WhatsApp link in a new tab
    window.open(waUrl, "_blank");
  };

  return (
    <main className="min-h-screen pt-28 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER SECTION */}
        <CatalogHeader
          badgeIcon={<MessageSquare className="w-4 h-4" />}
          badgeText="Respon Cepat 24/7"
          title="Hubungi Kami"
          description="Punya pertanyaan mengenai paket tour, sewa mobil, atau rental motor?
            Tim kami siap membantu menyusun rencana perjalanan liburanmu."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* INFO KONTAK (KIRI) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-primary text-white p-8 rounded-3xl space-y-8 shadow-xl">
              <h2 className="text-2xl font-bold border-b border-white/10 pb-4">
                Informasi Kontak
              </h2>

              <div className="space-y-6 text-sm">
                {site.address && (
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-accent/20 text-accent rounded-xl shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-accent">Alamat Kantor</p>
                      <p className="text-muted/80 text-xs mt-1 leading-relaxed">
                        {site.address}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-accent/20 text-accent rounded-xl shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-accent">WhatsApp & Telepon</p>
                    <p className="text-muted/80 text-xs mt-1">
                      +{site.whatsappNumber}
                    </p>
                  </div>
                </div>

                {site.email && (
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-accent/20 text-accent rounded-xl shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-accent">Email Support</p>
                      <p className="text-muted/80 text-xs mt-1 break-all">
                        {site.email}
                      </p>
                    </div>
                  </div>
                )}

                {site.serviceHours && (
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-accent/20 text-accent rounded-xl shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-accent">Jam Operasional</p>
                      <p className="text-muted/80 text-xs mt-1">
                        {site.serviceHours}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SEND FORM */}
          <div className="lg:col-span-7 bg-background p-8 rounded-3xl border border-muted shadow-lg">
            <h2 className="text-2xl font-bold text-primary mb-2">
              Kirim Pesan Layanan
            </h2>
            <p className="text-xs text-muted-foreground mb-6">
              Isi form di bawah ini untuk terhubung langsung ke WhatsApp Admin.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wider">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Masukkan nama kamu"
                    className="w-full px-4 py-3 bg-muted/30 rounded-xl text-sm border border-muted focus:outline-none focus:border-secondary transition-colors text-primary placeholder:text-muted-foreground"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wider">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="08123456789"
                    className="w-full px-4 py-3 bg-muted/30 rounded-xl text-sm border border-muted focus:outline-none focus:border-secondary transition-colors text-primary placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wider">
                  Layanan yang Ditanyakan
                </label>
                <select
                  value={formData.service}
                  onChange={(e) =>
                    setFormData({ ...formData, service: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-muted/30 rounded-xl text-sm border border-muted focus:outline-none focus:border-secondary transition-colors text-primary cursor-pointer"
                >
                  <option value="Paket Wisata">Paket Wisata / Tour</option>
                  <option value="Sewa Mobil">Sewa Mobil</option>
                  <option value="Sewa Motor">Sewa Motor</option>
                  <option value="Pertanyaan Umum">Pertanyaan Umum</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-primary mb-1.5 uppercase tracking-wider">
                  Pesan / Catatan Tambahan
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  placeholder="Tuliskan tanggal trip, jumlah orang, atau tipe armada yang kamu inginkan..."
                  className="w-full px-4 py-3 bg-muted/30 rounded-xl text-sm border border-muted focus:outline-none focus:border-secondary transition-colors text-primary placeholder:text-muted-foreground resize-none"
                />
              </div>

              <Button
                type="submit"
                size={"xl"}
                variant={"secondary"}
                className="w-full font-bold cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Kirim via WhatsApp
              </Button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
