import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../lib/storage';

export function WhatsAppButton() {
  const { storeSettings, chatbotSettings, currentRoute } = useStore();

  if (currentRoute === 'admin') return null;

  const targetNumber = chatbotSettings.whatsappSupportNumber || storeSettings.whatsappOrderNumber;
  const href = buildWhatsAppUrl(
    targetNumber,
    `Assalam-o-Alaikum ${storeSettings.brandName} Team! I would like to inquire about your shoe collection and EU sizing.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with customer support on WhatsApp"
      className="fixed bottom-5 left-5 z-40 h-12 px-4 bg-[#1B5E3A] hover:bg-[#14472B] text-white shadow-lg flex items-center gap-2 text-xs font-medium tracking-wide transition-transform duration-150 hover:scale-[1.02]"
    >
      <MessageCircle className="w-4 h-4" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Support</span>
    </a>
  );
}
