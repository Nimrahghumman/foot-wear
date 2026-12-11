import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function AdminChatbotSettingsSection() {
  const { chatbotSettings, updateChatbotSettings } = useStore();
  const [faqLabel, setFaqLabel] = useState('');
  const [faqKeywords, setFaqKeywords] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');

  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqLabel.trim() || !faqAnswer.trim()) return;
    const keywords = faqKeywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    updateChatbotSettings({
      customFaqs: [
        ...chatbotSettings.customFaqs,
        {
          id: `faq-${Date.now()}`,
          questionLabel: faqLabel.trim(),
          keywords: keywords.length > 0 ? keywords : [faqLabel.trim().toLowerCase()],
          answer: faqAnswer.trim(),
        },
      ],
    });
    setFaqLabel('');
    setFaqKeywords('');
    setFaqAnswer('');
  };

  const removeFaq = (id: string) => {
    updateChatbotSettings({
      customFaqs: chatbotSettings.customFaqs.filter((f) => f.id !== id),
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-[#141413]">Chatbot Settings</h2>
          <p className="text-xs text-[#635E56]">
            Configure the storefront Fashion Assistant replies, visibility, and WhatsApp routing.
          </p>
        </div>

        <label className="inline-flex items-center gap-2.5 bg-white border border-neutral-200 px-4 py-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={chatbotSettings.enabled}
            onChange={(e) => updateChatbotSettings({ enabled: e.target.checked })}
            className="accent-[#141413]"
          />
          <span>{chatbotSettings.enabled ? 'Chatbot Enabled' : 'Chatbot Disabled'}</span>
        </label>
      </div>

      <div className="bg-white border border-neutral-200 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              Chatbot Name
            </label>
            <input
              type="text"
              value={chatbotSettings.botName}
              onChange={(e) => updateChatbotSettings({ botName: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              WhatsApp Support Number
            </label>
            <input
              type="text"
              value={chatbotSettings.whatsappSupportNumber}
              onChange={(e) =>
                updateChatbotSettings({ whatsappSupportNumber: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-200 text-sm font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider mb-1">
            Welcome Message
          </label>
          <textarea
            rows={2}
            value={chatbotSettings.welcomeMessage}
            onChange={(e) => updateChatbotSettings({ welcomeMessage: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider mb-1">
            Delivery Information Reply
          </label>
          <textarea
            rows={2}
            value={chatbotSettings.deliveryInfo}
            onChange={(e) => updateChatbotSettings({ deliveryInfo: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider mb-1">
            Return &amp; Exchange Policy Reply
          </label>
          <textarea
            rows={2}
            value={chatbotSettings.returnPolicy}
            onChange={(e) => updateChatbotSettings({ returnPolicy: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider mb-1">
            Payment Methods Reply (COD / Bank / JazzCash / Easypaisa)
          </label>
          <textarea
            rows={2}
            value={chatbotSettings.paymentInfo}
            onChange={(e) => updateChatbotSettings({ paymentInfo: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-200 text-sm"
          />
        </div>
      </div>

      {/* Custom FAQ Responses */}
      <div className="bg-white border border-neutral-200 p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-[#141413]">
          Custom FAQ Auto-Replies
        </h3>
        <div className="space-y-3">
          {chatbotSettings.customFaqs.map((faq) => (
            <div
              key={faq.id}
              className="border border-neutral-200 p-4 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#141413]">{faq.questionLabel}</p>
                <p className="text-[11px] font-mono text-[#635E56]">
                  Triggers: {faq.keywords.join(', ')}
                </p>
                <p className="text-xs text-[#141413] pt-1">{faq.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => removeFaq(faq.id)}
                aria-label={`Remove ${faq.questionLabel}`}
                className="p-1.5 text-[#635E56] hover:text-[#DC2626]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddFaq} className="pt-4 border-t border-neutral-200 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={faqLabel}
              onChange={(e) => setFaqLabel(e.target.value)}
              placeholder="FAQ Title (e.g. Bridal Appointments)"
              className="px-3 py-2 border border-neutral-200 text-xs"
            />
            <input
              type="text"
              value={faqKeywords}
              onChange={(e) => setFaqKeywords(e.target.value)}
              placeholder="Keywords (e.g. appointment, bridal, studio)"
              className="px-3 py-2 border border-neutral-200 text-xs"
            />
          </div>
          <textarea
            rows={2}
            value={faqAnswer}
            onChange={(e) => setFaqAnswer(e.target.value)}
            placeholder="Automated chatbot response..."
            className="w-full px-3 py-2 border border-neutral-200 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#141413] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ Response</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminWebsiteSettingsSection() {
  const { storeSettings, updateStoreSettings, resetDemoData } = useStore();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-[#141413]">Website Settings</h2>
        <p className="text-xs text-[#635E56]">
          Configure brand identity, WhatsApp checkout number, and shipping thresholds.
        </p>
      </div>

      <div className="bg-white border border-neutral-200 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              Brand Name
            </label>
            <input
              type="text"
              value={storeSettings.brandName}
              onChange={(e) => updateStoreSettings({ brandName: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              WhatsApp Checkout Number (92300...)
            </label>
            <input
              type="text"
              value={storeSettings.whatsappOrderNumber}
              onChange={(e) =>
                updateStoreSettings({ whatsappOrderNumber: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-200 text-sm font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={storeSettings.tagline}
              onChange={(e) => updateStoreSettings({ tagline: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              Support Email
            </label>
            <input
              type="email"
              value={storeSettings.supportEmail}
              onChange={(e) => updateStoreSettings({ supportEmail: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              Atelier Address
            </label>
            <input
              type="text"
              value={storeSettings.atelierAddress}
              onChange={(e) => updateStoreSettings({ atelierAddress: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              Free Shipping Threshold (PKR)
            </label>
            <input
              type="number"
              value={storeSettings.freeShippingThreshold}
              onChange={(e) =>
                updateStoreSettings({
                  freeShippingThreshold: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 border border-neutral-200 text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1">
              Standard Shipping Fee (PKR)
            </label>
            <input
              type="number"
              value={storeSettings.standardShippingFee}
              onChange={(e) =>
                updateStoreSettings({
                  standardShippingFee: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 border border-neutral-200 text-sm font-mono tabular-nums"
            />
          </div>
          <div className="sm:col-span-2 space-y-2 pt-2 border-t border-neutral-200">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={storeSettings.announcementEnabled}
                onChange={(e) =>
                  updateStoreSettings({ announcementEnabled: e.target.checked })
                }
                className="accent-[#141413]"
              />
              <span>Show Top Announcement Banner</span>
            </label>
            <input
              type="text"
              value={storeSettings.announcementText}
              onChange={(e) => updateStoreSettings({ announcementText: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-lg font-semibold text-[#141413]">
            Restore Initial Demo Data
          </h3>
          <p className="text-xs text-[#635E56]">
            Reset products, orders, categories, and settings in localStorage back to defaults.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-neutral-300 hover:border-[#141413] text-xs font-medium uppercase tracking-wider whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </div>
  );
}
