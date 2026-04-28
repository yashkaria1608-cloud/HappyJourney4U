import React from "react";
import { Phone, MapPin, Mail, Instagram, Facebook } from "lucide-react";
import { BRAND, NAV_LINKS } from "../data/site";

export default function Footer() {
  const handleNav = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer
      data-testid="site-footer"
      className="relative bg-slate-950 text-white pt-20 pb-8 overflow-hidden"
    >
      <div className="absolute inset-0 -z-0 opacity-50">
        <div className="absolute -top-40 -left-20 w-96 h-96 rounded-full bg-brand-ocean/40 blur-[120px]" />
        <div className="absolute -bottom-40 -right-10 w-96 h-96 rounded-full bg-brand-orange/30 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Brand */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-white p-1.5">
                <img
                  src={BRAND.logoUrl}
                  alt="Happy Journey 4U"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="font-playfair text-2xl font-bold leading-none">
                  Happy Journey <span className="text-brand-orange">4U</span>
                </div>
                <div className="text-xs uppercase tracking-[0.2em] text-white/60 mt-1.5">
                  Established {BRAND.established}
                </div>
              </div>
            </div>
            <p className="mt-6 text-white/70 leading-relaxed max-w-md">
              Operated by <em>{BRAND.legalName}</em>, led by {BRAND.owner}. From
              the heart of Burhanpur, crafting personalised journeys across
              India and the world.
            </p>

            <div className="mt-7 flex gap-3">
              <a
                href="#"
                aria-label="Instagram"
                data-testid="social-instagram"
                className="h-10 w-10 rounded-full glass-dark flex items-center justify-center hover:text-brand-orange transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                data-testid="social-facebook"
                className="h-10 w-10 rounded-full glass-dark flex items-center justify-center hover:text-brand-orange transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-3">
            <div className="text-xs uppercase tracking-[0.22em] text-brand-orange font-semibold">
              Explore
            </div>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => handleNav(l.id)}
                    data-testid={`footer-nav-${l.id}`}
                    className="text-white/80 hover:text-brand-orange transition-colors text-[0.95rem]"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <div className="text-xs uppercase tracking-[0.22em] text-brand-orange font-semibold">
              Contact
            </div>
            <ul className="mt-5 space-y-4">
              <li className="flex gap-3">
                <MapPin className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                <span className="text-white/80 leading-relaxed">
                  {BRAND.address}
                </span>
              </li>
              {BRAND.phones.map((p) => (
                <li key={p.number} className="flex gap-3">
                  <Phone className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                  <a
                    href={`tel:${p.number.replace(/\s/g, "")}`}
                    className="text-white/80 hover:text-brand-orange transition-colors"
                  >
                    {p.number}
                  </a>
                </li>
              ))}
              <li className="flex gap-3">
                <Mail className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                <a
                  href={`mailto:${BRAND.email}`}
                  className="text-white/80 hover:text-brand-orange transition-colors"
                >
                  {BRAND.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-16 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/55">
          <div>
            © {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.
          </div>
          <div className="flex items-center gap-5">
            <span>Crafted with care in Burhanpur</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
