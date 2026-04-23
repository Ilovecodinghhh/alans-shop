import { useState, useEffect } from 'react';
import { api } from '../../lib/api';

export default function Settings() {
  const [config, setConfig] = useState<any>(null);
  useEffect(() => { api('/api/admin/config').then(setConfig).catch(() => {}); }, []);

  if (!config) return <div className="text-center py-20 text-gray-400">Loading settings...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
      <p className="text-gray-500 mb-8">Configure your store — changes take effect immediately</p>

      {/* Site */}
      <Section title="🏪 Site">
        <Row label="Name" value={config.site.name} />
        <Row label="Tagline" value={config.site.tagline} />
        <Row label="Primary Color" value={config.site.primaryColor} />
        <Row label="Locale" value={config.site.locale} />
      </Section>

      {/* Payment */}
      <Section title="💳 Payment">
        <Row label="Stripe" value={config.payment.stripeEnabled ? 'Enabled' : 'Disabled'} />
        <Row label="Alipay" value={config.payment.alipayEnabled ? 'Enabled' : 'Disabled'} />
        <Row label="Currency" value={config.payment.currency} />
      </Section>

      {/* AI */}
      <Section title="🤖 AI Assistant">
        <Row label="Enabled" value={config.ai.enabled ? 'Yes' : 'No'} />
        <Row label="Model" value={config.ai.model} />
        <Row label="Max Tokens" value={String(config.ai.maxTokens)} />
      </Section>

      {/* Modules */}
      <Section title="📦 Modules">
        {Object.entries(config.modules).map(([k, v]) => (
          <Row key={k} label={k} value={(v as boolean) ? '✅ Active' : '❌ Off'} />
        ))}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-pastel-green/20 shadow-sm p-6 mb-6">
      <h2 className="font-semibold text-gray-800 mb-4">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-800 font-medium">{value}</span>
    </div>
  );
}
