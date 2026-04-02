import { useState } from 'react';
import { getSettings, saveSettings } from '../utils/storage';
import { Save, CheckCircle } from 'lucide-react';

export default function Settings() {
  const [settings, setSettings] = useState(getSettings());
  const [saved, setSaved] = useState(false);

  function handleSave() {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>

      <div className="bg-dark-card border border-dark-border rounded-xl p-5 mb-4">
        <h2 className="text-gold text-sm font-semibold mb-4 uppercase tracking-wide">Company Details</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-dark-muted text-xs mb-1">Company TRN (Tax Registration Number)</label>
            <input
              type="text"
              value={settings.companyTRN || ''}
              onChange={e => setSettings(s => ({ ...s, companyTRN: e.target.value }))}
              placeholder="Enter 15-digit TRN"
              maxLength={15}
            />
          </div>
          <div>
            <label className="block text-dark-muted text-xs mb-1">Company Name Override</label>
            <input
              type="text"
              value={settings.companyName || ''}
              onChange={e => setSettings(s => ({ ...s, companyName: e.target.value }))}
              placeholder="Bunker Coffee Roaster"
            />
          </div>
          <div>
            <label className="block text-dark-muted text-xs mb-1">Company Phone</label>
            <input
              type="text"
              value={settings.companyPhone || ''}
              onChange={e => setSettings(s => ({ ...s, companyPhone: e.target.value }))}
              placeholder="+971 XX XXX XXXX"
            />
          </div>
          <div>
            <label className="block text-dark-muted text-xs mb-1">Company Email</label>
            <input
              type="email"
              value={settings.companyEmail || ''}
              onChange={e => setSettings(s => ({ ...s, companyEmail: e.target.value }))}
              placeholder="info@bunkercoffee.com"
            />
          </div>
        </div>
      </div>

      <div className="bg-dark-card border border-dark-border rounded-xl p-5 mb-6">
        <h2 className="text-gold text-sm font-semibold mb-4 uppercase tracking-wide">Bank Details</h2>
        <div>
          <label className="block text-dark-muted text-xs mb-1">Bank Details (shown on PDF)</label>
          <textarea
            value={settings.bankDetails || ''}
            onChange={e => setSettings(s => ({ ...s, bankDetails: e.target.value }))}
            placeholder={`Bank Name: Emirates NBD\nAccount Name: Bunker Coffee Roaster\nAccount Number: 1234567890\nIBAN: AE123456789012345678\nSWIFT: EBILAEAD`}
            rows={6}
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        className="flex items-center gap-2 bg-gold hover:bg-gold-dark text-dark font-semibold px-5 py-2 rounded-lg transition-colors"
      >
        {saved ? <CheckCircle size={16} /> : <Save size={16} />}
        {saved ? 'Saved!' : 'Save Settings'}
      </button>
    </div>
  );
}
