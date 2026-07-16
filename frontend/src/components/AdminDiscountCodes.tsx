import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { Plus, Pencil, Trash2, X, AlertCircle, Tag, Percent, DollarSign, Loader2 } from 'lucide-react';

export const AdminDiscountCodes: React.FC = () => {
  const [discountCodes, setDiscountCodes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('Percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [maxUses, setMaxUses] = useState('0');
  const [applicableCategory, setApplicableCategory] = useState('');
  const [applicableProductId, setApplicableProductId] = useState('');
  const [applicableProductIds, setApplicableProductIds] = useState<number[]>([]);
  const [productSearch, setProductSearch] = useState('');

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [codesData, productsData] = await Promise.all([
        apiFetch('/discountcodes'),
        apiFetch('/products')
      ]);
      setDiscountCodes(codesData);
      setProducts(productsData);
    } catch (err: any) {
      setError(err.message || 'Veriler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCodes = async () => {
    try {
      const data = await apiFetch('/discountcodes');
      setDiscountCodes(data);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const openAddModal = () => {
    setEditId(null);
    setCode('');
    setDiscountType('Percentage');
    setDiscountValue('');
    setIsActive(true);
    setMaxUses('0');
    setApplicableCategory('');
    setApplicableProductId('');
    setApplicableProductIds([]);
    setProductSearch('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (dcode: any) => {
    setEditId(dcode.id);
    setCode(dcode.code);
    setDiscountType(dcode.discountType);
    setDiscountValue(dcode.discountValue.toString());
    setIsActive(dcode.isActive);
    setMaxUses(dcode.maxUses.toString());
    setApplicableCategory(dcode.applicableCategory || '');
    setApplicableProductId(dcode.applicableProductId ? dcode.applicableProductId.toString() : '');
    
    // Set applicableProductIds, check legacy applicableProductId as well
    let ids: number[] = [];
    if (dcode.applicableProductIds && dcode.applicableProductIds.length > 0) {
      ids = [...dcode.applicableProductIds];
    } else if (dcode.applicableProductId) {
      ids = [dcode.applicableProductId];
    }
    setApplicableProductIds(ids);
    
    setProductSearch('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Bu indirim kodunu silmek istediğinize emin misiniz?")) return;
    try {
      await apiFetch(`/discountcodes/${id}`, { method: 'DELETE' });
      setDiscountCodes(prev => prev.filter(c => c.id !== id));
    } catch (err: any) {
      alert(err.message || "Silinemedi.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    const payload = {
      code,
      discountType,
      discountValue: parseFloat(discountValue),
      isActive,
      maxUses: parseInt(maxUses) || 0,
      applicableCategory: applicableCategory.trim() || null,
      applicableProductId: applicableProductId ? parseInt(applicableProductId) : null,
      applicableProductIds: applicableProductIds.length > 0 ? applicableProductIds : null,
      id: editId || 0
    };

    try {
      if (editId) {
        await apiFetch(`/discountcodes/${editId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await apiFetch('/discountcodes', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      setIsModalOpen(false);
      fetchCodes();
    } catch (err: any) {
      setFormError(err.message || 'Bir hata oluştu.');
    } finally {
      setFormLoading(false);
    }
  };

  const uniqueCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean))) as string[];
  const filteredProducts = products.filter(p => p.title.toLowerCase().includes(productSearch.toLowerCase()));

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-cyan-500" />
        <span>Kodlar yükleniyor...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-neutral-100">İndirim Kodları</h2>
          <p className="text-sm text-neutral-400 mt-1">Müşterilerinize özel kampanya kodları oluşturun.</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-2 text-sm shadow-lg shadow-cyan-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Yeni Kod
        </button>
      </div>

      <div className="glass rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-neutral-400 bg-white/5 border-b border-white/5">
              <tr>
                <th className="px-5 py-4 font-bold tracking-wider">Kod</th>
                <th className="px-5 py-4 font-bold tracking-wider">Tür & Değer</th>
                <th className="px-5 py-4 font-bold tracking-wider">Durum</th>
                <th className="px-5 py-4 font-bold tracking-wider">Kullanım</th>
                <th className="px-5 py-4 font-bold tracking-wider">Kısıtlamalar</th>
                <th className="px-5 py-4 font-bold tracking-wider text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {discountCodes.map(dcode => (
                <tr key={dcode.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-5 font-bold text-cyan-400">{dcode.code}</td>
                  <td className="p-5 text-neutral-300">
                    {dcode.discountType === 'Percentage' ? (
                      <span className="flex items-center gap-1"><Percent className="w-3 h-3 text-neutral-400"/> %{dcode.discountValue}</span>
                    ) : (
                      <span className="flex items-center gap-1"><DollarSign className="w-3 h-3 text-neutral-400"/> {dcode.discountValue} TL</span>
                    )}
                  </td>
                  <td className="p-5">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${dcode.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                      {dcode.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </td>
                  <td className="p-5 text-neutral-400">
                    {dcode.currentUses} / {dcode.maxUses === 0 ? 'Sınırsız' : dcode.maxUses}
                  </td>
                  <td className="p-5 text-neutral-400 text-xs">
                    {dcode.applicableCategory && <div className="mb-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded inline-block">Kat: {dcode.applicableCategory}</div>}
                    {(() => {
                      const ids: number[] = [];
                      if (dcode.applicableProductIds && dcode.applicableProductIds.length > 0) {
                        ids.push(...dcode.applicableProductIds);
                      } else if (dcode.applicableProductId) {
                        ids.push(dcode.applicableProductId);
                      }
                      
                      if (ids.length > 0) {
                        return (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {ids.map(id => {
                              const prod = products.find(p => p.id === id);
                              return (
                                <span key={id} className="bg-neutral-800 text-neutral-300 border border-white/5 px-2 py-0.5 rounded">
                                  {prod ? prod.title : `Ürün #${id}`}
                                </span>
                              );
                            })}
                          </div>
                        );
                      }
                      return null;
                    })()}
                    {!dcode.applicableCategory && !dcode.applicableProductId && (!dcode.applicableProductIds || dcode.applicableProductIds.length === 0) && (
                      <span className="text-neutral-500">Kısıtlama Yok</span>
                    )}
                  </td>
                  <td className="p-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEditModal(dcode)}
                        className="p-2 text-neutral-400 hover:text-cyan-400 transition-colors border border-white/5 hover:border-cyan-500/30 rounded-lg hover:bg-cyan-500/10 cursor-pointer"
                        title="Düzenle"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(dcode.id)}
                        className="p-2 text-neutral-400 hover:text-rose-400 transition-colors border border-white/5 hover:border-rose-500/30 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {discountCodes.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500">
                    Henüz indirim kodu oluşturulmamış.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass w-full max-w-md rounded-2xl border border-white/10 shadow-2xl p-6 md:p-8 flex flex-col gap-6 relative animate-scaleUp">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl md:text-2xl font-black text-neutral-100">
              {editId ? 'Kodu Düzenle' : 'Yeni Kod Ekle'}
            </h2>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">İndirim Kodu</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="YAZILIM10"
                    className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2 pl-10 pr-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">İndirim Türü</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value)}
                    className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2 px-3 text-sm text-neutral-100 focus:outline-none"
                  >
                    <option value="Percentage">Yüzdelik (%)</option>
                    <option value="Fixed">Sabit (TL)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Miktar/Oran</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder="10"
                    className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2 px-3 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Kullanım Limiti</label>
                  <input
                    type="number"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    placeholder="0 = Sınırsız"
                    className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2 px-3 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                  />
                </div>
                <div className="flex flex-col gap-1.5 justify-end">
                  <label className="flex items-center gap-2 text-sm text-neutral-300 cursor-pointer p-2 bg-neutral-900 rounded-xl border border-white/5 hover:bg-neutral-800">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="rounded border-white/10 bg-neutral-900 text-cyan-500 focus:ring-cyan-500/50"
                    />
                    Kod Aktif
                  </label>
                </div>
              </div>

              <div className="mt-2 pt-4 border-t border-white/5 flex flex-col gap-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Kısıtlamalar (Opsiyonel)</h3>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Kategori</label>
                  <select
                    value={applicableCategory}
                    onChange={(e) => setApplicableCategory(e.target.value)}
                    className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2 px-3 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                  >
                    <option value="">Kısıtlama Yok (Tüm Kategoriler)</option>
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 relative">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Geçerli Ürünler</label>
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Ürün ara ve ekle..."
                    className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2 px-3 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                  />
                  {productSearch && (
                     <div className="absolute top-full left-0 w-full bg-neutral-800 border border-white/10 rounded-xl mt-2 max-h-48 overflow-y-auto z-10 shadow-xl">
                        {filteredProducts
                          .filter(p => !applicableProductIds.includes(p.id))
                          .map(p => (
                             <div 
                               key={p.id} 
                               className="px-4 py-2.5 text-sm hover:bg-neutral-700 cursor-pointer transition-colors border-b border-white/5 last:border-0 text-left"
                               onClick={() => {
                                 setApplicableProductIds(prev => [...prev, p.id]);
                                 setProductSearch('');
                               }}
                             >
                               {p.title} <span className="text-neutral-500 ml-2">({p.category})</span>
                             </div>
                          ))}
                        {filteredProducts.filter(p => !applicableProductIds.includes(p.id)).length === 0 && (
                          <div className="px-4 py-2.5 text-sm text-neutral-500">Ürün bulunamadı</div>
                        )}
                     </div>
                  )}
                  
                  {/* Selected products tags */}
                  {applicableProductIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {applicableProductIds.map(id => {
                        const prod = products.find(p => p.id === id);
                        return (
                          <div 
                            key={id} 
                            className="flex items-center gap-1 bg-neutral-800 text-neutral-200 border border-white/10 px-2.5 py-1 rounded-xl text-xs"
                          >
                            <span>{prod ? prod.title : `Ürün #${id}`}</span>
                            <button
                              type="button"
                              onClick={() => setApplicableProductIds(prev => prev.filter(x => x !== id))}
                              className="text-neutral-400 hover:text-rose-400 transition-colors p-0.5 rounded cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={formLoading}
                className="mt-4 w-full bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold py-3 rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                {formLoading ? 'Kaydediliyor...' : (editId ? 'Değişiklikleri Kaydet' : 'Kodu Oluştur')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
