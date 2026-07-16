import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { CreditCard, ShieldCheck, CheckCircle2, XCircle, ChevronRight } from 'lucide-react';

export const PaymentSimulation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const orderNumber = searchParams.get('orderNumber') || '';
  const amount = searchParams.get('amount') || '0.00';

  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [message, setMessage] = useState('');

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardHolder || !expiry || !cvv) {
      setStatus('failed');
      setMessage('Lütfen tüm kart bilgilerini eksiksiz doldurunuz.');
      return;
    }

    setLoading(true);
    setMessage('');

    // Simulate failure if the card number starts with '4000' (test card rejection)
    const cleanCard = cardNumber.replace(/\s+/g, '');
    const outcome = cleanCard.startsWith('4000') ? 'failed' : 'success';

    try {
      const response = await apiFetch('/payment/webhook', {
        method: 'POST',
        body: JSON.stringify({
          orderNumber,
          status: outcome
        })
      });

      setStatus(outcome);
      setMessage(response?.message || (outcome === 'success' ? 'Ödeme başarıyla doğrulandı.' : 'Ödeme reddedildi.'));
    } catch (err: any) {
      setStatus('failed');
      setMessage(err.message || 'Ödeme sunucusuyla bağlantı kurulamadı.');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (priceStr: string) => {
    const priceNum = parseFloat(priceStr);
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(priceNum);
  };

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-neutral-950 text-neutral-100">
        <div className="glass p-10 rounded-2xl w-full max-w-md border border-emerald-500/20 text-center shadow-2xl relative">
          
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex flex-col items-center gap-4 mb-6">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 animate-bounce" />
            <h2 className="text-2xl font-black text-emerald-400">Ödeme Başarılı!</h2>
            <p className="text-neutral-400 text-sm max-w-xs">
              Siparişiniz alındı ve lisans anahtarlarınız hazırlandı.
            </p>
          </div>

          <div className="bg-neutral-900 border border-white/5 p-4 rounded-xl text-left text-sm flex flex-col gap-2 mb-8">
            <div className="flex justify-between text-neutral-400">
              <span>Sipariş No:</span>
              <span className="font-bold text-neutral-200">{orderNumber}</span>
            </div>
            <div className="flex justify-between text-neutral-400">
              <span>Tutar:</span>
              <span className="font-bold text-cyan-300">{formatPrice(amount)}</span>
            </div>
            <div className="flex justify-between text-neutral-400">
              <span>Durum:</span>
              <span className="text-emerald-400 font-bold">Ödendi (Shopier)</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/orders')}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-600/10 cursor-pointer"
          >
            <span>Siparişlerime Git</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-neutral-950 text-neutral-100">
      
      <div className="glass p-8 rounded-2xl w-full max-w-md border border-white/5 shadow-2xl relative">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-black text-neutral-100">Güvenli Ödeme</h2>
              <span className="text-xs text-neutral-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> shopier güvencesiyle
              </span>
            </div>
          </div>
          <span className="text-lg font-black text-cyan-300">{formatPrice(amount)}</span>
        </div>

        {status === 'failed' && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-sm mb-6">
            <XCircle className="w-5 h-5 flex-shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold">Ödeme Başarısız</span>
              <span className="text-xs text-rose-400/80 mt-0.5">{message}</span>
            </div>
          </div>
        )}

        <form onSubmit={handlePayment} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Kart Sahibi</label>
            <input
              type="text"
              required
              value={cardHolder}
              onChange={(e) => setCardHolder(e.target.value)}
              placeholder="JOHN DOE"
              className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Kart Numarası</label>
            <input
              type="text"
              required
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="0000 0000 0000 0000"
              className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Son Kullanma</label>
              <input
                type="text"
                required
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                placeholder="MM/YY"
                className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700 text-center"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">CVV / CVC</label>
              <input
                type="text"
                required
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                placeholder="000"
                className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700 text-center"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-400 hover:bg-cyan-300 disabled:bg-neutral-800 disabled:text-neutral-500 text-neutral-950 font-bold py-4 rounded-xl text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-400/15 hover:shadow-cyan-400/25 mt-4"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-neutral-950"></div>
            ) : (
              'Güvenli Ödeme Yap'
            )}
          </button>
        </form>
      </div>

    </div>
  );
};
