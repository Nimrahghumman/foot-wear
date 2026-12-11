import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl, formatPKR } from '../../lib/storage';
import { ChatMessage } from '../../types';

const QUICK_PROMPTS = [
  'Shop Now',
  'New Arrivals',
  'Delivery Information',
  'Return Policy',
  'Contact Us',
];

export function FashionChatbot() {
  const {
    chatbotSettings,
    chatMessages,
    setChatMessages,
    clearChatHistory,
    products,
    storeSettings,
    navigate,
    currentRoute,
  } = useStore();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isTyping, isOpen]);

  if (!chatbotSettings.enabled || currentRoute === 'admin') {
    return null;
  }

  const generateRuleBasedReply = (query: string): string => {
    const q = query.toLowerCase().trim();

    for (const faq of chatbotSettings.customFaqs) {
      if (faq.keywords.some((kw) => kw.trim() && q.includes(kw.trim().toLowerCase()))) {
        return faq.answer;
      }
    }

    const matchedProduct = products.find(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        q.split(/\s+/).some((word) => word.length > 3 && p.name.toLowerCase().includes(word))
    );
    if (
      matchedProduct &&
      (q.includes('price') ||
        q.includes('cost') ||
        q.includes('size') ||
        q.includes('color') ||
        q.includes('stock') ||
        q.includes('material') ||
        matchedProduct.name.toLowerCase().includes(q))
    ) {
      const effective = matchedProduct.salePrice ?? matchedProduct.price;
      const priceStr =
        matchedProduct.originalPrice > effective
          ? `${formatPKR(effective)} (${matchedProduct.discountPercent}% off ${formatPKR(matchedProduct.originalPrice)})`
          : formatPKR(effective);
      const colorsStr = matchedProduct.colors.map((c) => c.name).join(', ');
      return `${matchedProduct.name} by ${matchedProduct.brand} (${matchedProduct.category}) is ${priceStr}. Material: ${matchedProduct.material}. Sole: ${matchedProduct.soleMaterial}. EU Sizes: ${matchedProduct.sizes.join(', ')}. Colors: ${colorsStr}. ${matchedProduct.stock > 0 ? `${matchedProduct.stock} pairs in stock.` : 'Currently out of stock.'}`;
    }

    if (
      q === 'shop now' ||
      q.includes('shop') ||
      q.includes('collection') ||
      q.includes('catalog') ||
      q.includes('shoe') ||
      q.includes('sneaker')
    ) {
      const categories = Array.from(new Set(products.map((p) => p.category))).join(', ');
      return `We carry ${products.length} footwear styles across ${categories}. Prices start from ${formatPKR(Math.min(...products.map((p) => p.salePrice ?? p.price)))}. Ask me about Sneakers, Running Shoes, Formal Leather Shoes, Boots, or Women's Footwear!`;
    }

    if (q.includes('new arrival') || q.includes('latest') || q.includes('new')) {
      const arrivals = products.filter((p) => p.newArrival).slice(0, 4);
      if (arrivals.length === 0) return 'Browse our Collections page to view all current releases.';
      const list = arrivals
        .map((p) => `• ${p.name} — ${formatPKR(p.salePrice ?? p.price)}`)
        .join('\n');
      return `Newest footwear arrivals:\n${list}`;
    }

    if (
      q.includes('delivery') ||
      q.includes('shipping') ||
      q.includes('courier') ||
      q.includes('days') ||
      q.includes('charges')
    ) {
      return chatbotSettings.deliveryInfo;
    }

    if (q.includes('return') || q.includes('exchange') || q.includes('refund')) {
      return chatbotSettings.returnPolicy;
    }

    if (
      q.includes('cod') ||
      q.includes('cash on delivery') ||
      q.includes('jazzcash') ||
      q.includes('easypaisa') ||
      q.includes('bank') ||
      q.includes('payment') ||
      q.includes('pay')
    ) {
      return chatbotSettings.paymentInfo;
    }

    if (q.includes('price') || q.includes('range') || q.includes('how much')) {
      const minP = Math.min(...products.map((p) => p.salePrice ?? p.price));
      const maxP = Math.max(...products.map((p) => p.salePrice ?? p.price));
      return `Our footwear ranges from ${formatPKR(minP)} for Kids' Casual Shoes & Comfort Sandals up to ${formatPKR(maxP)} for handcrafted Brown Leather Boots.`;
    }

    if (q.includes('color') || q.includes('colours') || q.includes('shade')) {
      return 'Popular colorways include Chalk White, Obsidian Black, Chestnut Burnished Leather, Blush Rose Suede, Saddle Tan, and Cognac Pebble. Select any swatch on a product page to preview it.';
    }

    if (q.includes('size') || q.includes('sizes') || q.includes('eu') || q.includes('fit')) {
      return 'Men’s & Unisex shoes are stocked in EU 39–45, Women’s shoes in EU 36–41, and Kids’ Casual Shoes in EU 28–34. Every product page displays exact size availability.';
    }

    if (q.includes('track') || q.includes('order status')) {
      return 'Orders ship via TCS or Leopards Courier with WhatsApp tracking updates. Share your order number (e.g. SS-26105) with our WhatsApp support team for live status.';
    }

    if (
      q.includes('contact') ||
      q.includes('whatsapp') ||
      q.includes('address') ||
      q.includes('lahore') ||
      q.includes('phone')
    ) {
      return `Reach our concierge at ${storeSettings.supportEmail} or WhatsApp +${chatbotSettings.whatsappSupportNumber}. Flagship Store: ${storeSettings.atelierAddress}.`;
    }

    return `Thank you for visiting ${storeSettings.brandName}. I can help with shoe prices, EU sizes, leather/mesh materials, new arrivals, delivery across Pakistan, Cash on Delivery, JazzCash/Easypaisa, returns, or order tracking.`;
  };

  const handleSend = (textToSend?: string) => {
    const cleanText = (textToSend ?? input).trim();
    if (!cleanText || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: cleanText,
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const replyText = generateRuleBasedReply(cleanText);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: replyText,
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);

      if (cleanText.toLowerCase() === 'shop now') {
        navigate('shop', { category: 'All' });
      }
    }, 420);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <div
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[370px] bg-[#FAF7F2] border border-[#E6DEC8] shadow-2xl flex flex-col overflow-hidden transition-all duration-200"
          role="dialog"
          aria-label={chatbotSettings.botName}
        >
          <div className="bg-[#141413] text-[#FAF7F2] px-4 py-3.5 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-semibold leading-tight">
                {chatbotSettings.botName}
              </h3>
              <p className="text-[11px] text-[#B8B2A6] tracking-wide">
                {storeSettings.brandName} Concierge
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearChatHistory}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="w-8 h-8 flex items-center justify-center text-[#B8B2A6] hover:text-white transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="w-8 h-8 flex items-center justify-center text-[#B8B2A6] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="h-80 overflow-y-auto p-4 space-y-3 bg-[#FAF7F2]">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-[#141413] text-[#FAF7F2]'
                      : 'bg-white border border-[#E6DEC8] text-[#141413]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#E6DEC8] px-3.5 py-2.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-[#A67C37] rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-[#A67C37] rounded-full animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 bg-[#A67C37] rounded-full animate-bounce [animation-delay:240ms]" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 bg-[#F2ECE1] border-t border-[#E6DEC8] flex items-center gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => handleSend(label)}
                className="px-2.5 py-1.5 bg-white hover:bg-[#141413] hover:text-[#FAF7F2] border border-[#E6DEC8] text-[11px] font-medium text-[#141413] transition-colors whitespace-nowrap shrink-0"
              >
                {label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-[#E6DEC8] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sneakers, EU sizes, delivery..."
              aria-label="Message Footwear Assistant"
              className="flex-1 min-w-0 px-3 py-2 bg-[#FAF7F2] border border-[#E6DEC8] text-xs text-[#141413] placeholder:text-[#635E56] focus:outline-none focus:border-[#A67C37]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="w-9 h-9 bg-[#141413] hover:bg-[#A67C37] text-[#FAF7F2] flex items-center justify-center transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="px-3 py-1.5 bg-[#FAF7F2] border-t border-[#E6DEC8] flex items-center justify-between text-[10px] text-[#635E56]">
            <span>Instant Store Concierge</span>
            <a
              href={buildWhatsAppUrl(
                chatbotSettings.whatsappSupportNumber,
                'Assalam-o-Alaikum, I need shoe sizing or order assistance.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#141413] underline underline-offset-2 hover:text-[#A67C37]"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? `Close ${chatbotSettings.botName}` : `Open ${chatbotSettings.botName}`}
        className="ml-auto h-12 px-4 bg-[#141413] hover:bg-[#2B2926] text-[#FAF7F2] border border-[#A67C37]/40 shadow-lg flex items-center gap-2.5 text-xs font-medium tracking-wide transition-transform duration-150 hover:scale-[1.02]"
      >
        {isOpen ? (
          <X className="w-4 h-4 text-[#C69C53]" />
        ) : (
          <MessageSquare className="w-4 h-4 text-[#C69C53]" />
        )}
        <span className="hidden sm:inline whitespace-nowrap">{chatbotSettings.botName}</span>
      </button>
    </div>
  );
}
