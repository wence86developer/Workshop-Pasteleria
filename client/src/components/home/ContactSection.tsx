/**
 * ContactSection Component
 *
 * Displays contact information (email & phone) and an inquiry form
 * (e.g., for dessert tables, weddings, and custom events) that opens
 * a pre-filled `mailto:` message.
 */
import React, { useState } from "react";
import { Mail, Phone, Send } from "lucide-react";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { submitContactMessage } from "../../services/api";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

export const ContactSection: React.FC = () => {
  const { settings } = useSiteSettings();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventType, setEventType] = useState("Mesa Dulce / Evento");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const titleRef = useScrollReveal<HTMLHeadingElement>({
    origin: "left",
    distance: "70px",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await submitContactMessage({
        name,
        email,
        phone,
        eventType,
        message,
      });
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setSent(true);
      setTimeout(() => setSent(false), 5000);
    } catch {
      const subject = `Consulta: ${eventType} — ${name}`;
      const body = `Nombre: ${name}\nEmail: ${email}\nTeléfono: ${phone}\nTipo de evento: ${eventType}\n\nMensaje:\n${message}`;
      window.location.href = `mailto:${settings.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-pastel-pink">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold mb-2">
            Hablemos
          </p>
          <h2
            ref={titleRef}
            className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3"
          >
            Contacto & Eventos Especiales
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto text-sm sm:text-base">
            ¿Planeás una boda, cumpleaños, eventos especiales o mesa dulce? Escribinos y armamos una propuesta
            a tu medida.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Direct Contact Details */}
          <div className="space-y-4">
            <Card className="p-5 bg-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-lg bg-pastel-pink text-rose">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Email</h3>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-xs text-gray-600 hover:text-rose break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            </Card>

            <Card className="p-5 bg-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-lg bg-pastel-pink text-rose">
                  <Phone size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Teléfono / WhatsApp</h3>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                    className="text-xs text-gray-600 hover:text-rose"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>
            </Card>
          </div>

          {/* Contact Inquiry Form */}
          <Card className="md:col-span-2 p-6 sm:p-8 bg-white">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contact-name">Nombre completo</Label>
                  <Input
                    id="contact-name"
                    placeholder="Tu nombre"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-email">Correo electrónico</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contact-phone">Teléfono</Label>
                  <Input
                    id="contact-phone"
                    type="tel"
                    placeholder="+54 383 ..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-event">Tipo de solicitud</Label>
                  <select
                    id="contact-event"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="mt-1.5 w-full h-10 rounded-lg border border-blush bg-white px-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-rose"
                  >
                    <option value="Mesa Dulce / Evento">Mesa Dulce / Evento</option>
                    <option value="Torta de Bodas">Torta de Bodas</option>
                    <option value="Cumpleaños / Aniversario">Cumpleaños / Aniversario</option>
                    <option value="Consulta General">Consulta General</option>
                  </select>
                </div>
              </div>

              <div>
                <Label htmlFor="contact-message">Mensaje</Label>
                <Textarea
                  id="contact-message"
                  placeholder="Contanos fecha del evento, cantidad de invitados y sabores preferidos..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="mt-1.5"
                />
              </div>

              <Button type="submit" disabled={sending} className="w-full sm:w-auto gap-2">
                <Send size={16} />
                {sending ? "Enviando..." : "Enviar Consulta"}
              </Button>

              {sent && (
                <p className="text-xs text-green-700 font-medium">
                  ¡Tu consulta fue enviada! Nos pondremos en contacto a la brevedad.
                </p>
              )}
            </form>
          </Card>
        </div>
      </div>
    </section>
  );
};
