import React, { useEffect, useState } from 'react';
import { apiFetch, getMediaUrl } from '../utils/api';
import { Plus, Pencil, Trash2, X, Image as ImageIcon, Video as VideoIcon, AlertCircle, Sparkles, LayoutDashboard, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminAnalytics } from '../components/AdminAnalytics';
import { AdminDiscountCodes } from '../components/AdminDiscountCodes';


export const AdminDashboard: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState<'products' | 'analytics' | 'discount_codes'>('products');
  
  // Form modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState<number | null>(null);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [category, setCategory] = useState('Genel');
  const [tags, setTags] = useState('');
  const [supportedFeatures, setSupportedFeatures] = useState('');
  const [unsupportedFeatures, setUnsupportedFeatures] = useState('');
  const [supportedPlatforms, setSupportedPlatforms] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [licenseDurationMonths, setLicenseDurationMonths] = useState('12');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [hasSourceFile, setHasSourceFile] = useState(false);
  const [deleteSourceFile, setDeleteSourceFile] = useState(false);
  
  // Edit media fields
  const [existingMedia, setExistingMedia] = useState<any[]>([]);
  const [keepMediaIds, setKeepMediaIds] = useState<number[]>([]);
  const [mainImageId, setMainImageId] = useState<number | null>(null);

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  
  const [aiLoading, setAiLoading] = useState(false);

  // Delete confirm state
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmTitle, setDeleteConfirmTitle] = useState<string>('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/products');
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Ürünler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditProductId(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setStockQuantity('');
    setCategory('Genel');
    setTags('');
    setSupportedFeatures('');
    setUnsupportedFeatures('');
    setSupportedPlatforms([]);
    setSelectedFiles([]);
    setMainImageIndex(0);
    setExistingMedia([]);
    setKeepMediaIds([]);
    setMainImageId(null);
    setLicenseDurationMonths('12');
    setSourceFile(null);
    setHasSourceFile(false);
    setDeleteSourceFile(false);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: any) => {
    setEditProductId(product.id);
    setTitle(product.title);
    setDescription(product.description);
    setPrice(product.price.toString());
    setStockQuantity(product.stockQuantity.toString());
    setCategory(product.category || 'Genel');
    setTags(product.tags?.join(', ') || '');
    setSupportedFeatures(product.supportedFeatures?.join(', ') || '');
    setUnsupportedFeatures(product.unsupportedFeatures?.join(', ') || '');
    setSupportedPlatforms(product.supportedPlatforms || []);
    setSelectedFiles([]);
    setMainImageIndex(0);
    setExistingMedia(product.media || []);
    setKeepMediaIds((product.media || []).map((m: any) => m.id));
    const mainMedia = product.media?.find((m: any) => m.isMain);
    setMainImageId(mainMedia ? mainMedia.id : null);
    setLicenseDurationMonths(product.licenseDurationMonths?.toString() || '12');
    setSourceFile(null);
    setHasSourceFile(!!product.sourceFileName);
    setDeleteSourceFile(false);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...filesArray]);
    }
  };

  const handleRemoveSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
    if (mainImageIndex === index) {
      setMainImageIndex(0);
    } else if (mainImageIndex > index) {
      setMainImageIndex(mainImageIndex - 1);
    }
  };

  const handleToggleKeepMedia = (id: number) => {
    setKeepMediaIds((prev) => {
      const isKeeping = prev.includes(id);
      if (isKeeping) {
        if (mainImageId === id) {
          setMainImageId(null);
        }
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleMoveMedia = (index: number, direction: 'left' | 'right') => {
    const newMedia = [...existingMedia];
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newMedia.length) return;

    // Swap elements
    const temp = newMedia[index];
    newMedia[index] = newMedia[targetIndex];
    newMedia[targetIndex] = temp;

    setExistingMedia(newMedia);
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await apiFetch(`/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message || 'Ürün silinemedi.');
    }
  };

  const handleAiGenerate = async () => {
    if (!title.trim()) {
      setFormError('Lütfen önce ürünün adını yazın.');
      return;
    }
    setAiLoading(true);
    setFormError('');
    try {
      const data = await apiFetch('/ai/generate-product', {
        method: 'POST',
        body: JSON.stringify({ title }),
      });
      if (data.description) setDescription(data.description);
      if (data.price) setPrice(data.price.toString());
      if (data.category) setCategory(data.category);
      if (data.tags) setTags(data.tags.join(', '));
      if (data.supportedFeatures) setSupportedFeatures(data.supportedFeatures.join(', '));
      if (data.unsupportedFeatures) setUnsupportedFeatures(data.unsupportedFeatures.join(', '));
    } catch (err: any) {
      setFormError(err.message || 'AI içerik oluşturamadı.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Pre-validations
    if (!title.trim()) {
      setFormError('Ürün adı boş geçilemez.');
      return;
    }
    if (parseFloat(price) < 0) {
      setFormError('Fiyat negatif olamaz.');
      return;
    }
    if (parseInt(stockQuantity) < 0) {
      setFormError('Stok miktarı negatif olamaz.');
      return;
    }

    setFormLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('stockQuantity', stockQuantity);
    formData.append('category', category);
    formData.append('licenseDurationMonths', licenseDurationMonths);
    
    tags.split(',').map(t => t.trim()).filter(Boolean).forEach(t => formData.append('tags', t));
    supportedFeatures.split(',').map(f => f.trim()).filter(Boolean).forEach(f => formData.append('supportedFeatures', f));
    unsupportedFeatures.split(',').map(f => f.trim()).filter(Boolean).forEach(f => formData.append('unsupportedFeatures', f));
    supportedPlatforms.forEach(p => formData.append('supportedPlatforms', p));

    if (selectedFiles.length > 0) {
      selectedFiles.forEach((file) => {
        formData.append('files', file);
      });
      formData.append('mainImageIndex', mainImageIndex.toString());
    }

    if (sourceFile) {
      formData.append('SourceFile', sourceFile);
    }
    if (editProductId && deleteSourceFile) {
      formData.append('DeleteSourceFile', 'true');
    }

    try {
      if (editProductId) {
        // Append IDs of media to keep
        keepMediaIds.forEach((id) => formData.append('keepMediaIds', id.toString()));
        if (mainImageId) {
          formData.append('mainImageId', mainImageId.toString());
        }
        
        // Append media order sequence (filtering only kept media IDs)
        const keptOrderedMedia = existingMedia.filter(m => keepMediaIds.includes(m.id));
        keptOrderedMedia.forEach((m) => {
          formData.append('mediaOrder', m.id.toString());
        });

        await apiFetch(`/products/${editProductId}`, {
          method: 'PUT',
          body: formData,
        });
      } else {
        await apiFetch('/products', {
          method: 'POST',
          body: formData,
        });
      }

      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      setFormError(err.message || 'Ürün kaydedilirken bir hata oluştu.');
    } finally {
      setFormLoading(false);
    }
  };

  const formatPrice = (priceVal: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(priceVal);
  };

  const uniqueAdminCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean))) as string[];

  return (
    <div className="bg-neutral-950 text-neutral-100 min-h-screen py-12 px-6 md:px-12">
      <div className="max-w-6xl mx-auto">
        
        {/* Header bar */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4 border-l-4 border-cyan-500 pl-4">
          <div>
            <h1 className="text-3xl font-black m-0">Yönetim Paneli</h1>
            <p className="text-sm text-neutral-400 mt-1">Sistem üzerindeki ürünleri ve satış analizlerini yönetin.</p>
          </div>
          
          <div className="flex bg-neutral-900 rounded-xl p-1 border border-white/5 w-max">
            <button
              onClick={() => setActiveTab('products')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'products'
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutDashboard size={16} />
              Ürün Yönetimi
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'analytics'
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <BarChart3 size={16} />
              Analizler
            </button>
            <button
              onClick={() => setActiveTab('discount_codes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'discount_codes'
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles size={16} />
              İndirim Kodları
            </button>
          </div>
        </div>

        {activeTab === 'products' && (
          <div className="flex justify-end mb-6">
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-cyan-600/15 cursor-pointer transition-all"
            >
              <Plus className="w-5 h-5" /> Ürün Ekle
            </button>
          </div>
        )}

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-sm mb-6">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'products' ? (
          loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cyan-500"></div>
              <span className="text-neutral-400 text-sm font-medium">Veriler Yükleniyor...</span>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 border border-white/5 rounded-2xl glass">
              <p className="text-neutral-500">Henüz listelenmiş ürün bulunmuyor. Ekleme yaparak başlayabilirsiniz.</p>
            </div>
          ) : (
            <div className="glass rounded-2xl border border-white/5 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-neutral-900 border-b border-white/5 text-neutral-400 font-bold uppercase tracking-wider text-xs">
                      <th className="p-5">Görsel</th>
                      <th className="p-5">Ürün Adı</th>
                      <th className="p-5">Fiyat</th>
                      <th className="p-5">Stok</th>
                      <th className="p-5 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {products.map((p) => {
                      const mainMedia = p.media?.find((m: any) => m.isMain) || p.media?.[0];
                      const imageUrl = mainMedia ? getMediaUrl(mainMedia.filePath) : '/placeholder.jpg';

                      return (
                        <tr key={p.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-5">
                            <Link to={`/products/${p.id}`} className="block w-16 h-12 rounded-lg bg-neutral-900 overflow-hidden border border-white/5 hover:border-cyan-500/30 transition-all flex items-center justify-center">
                              <img src={imageUrl} alt={p.title} className="w-full h-full object-cover" />
                            </Link>
                          </td>
                          <td className="p-5">
                            <Link to={`/products/${p.id}`} className="font-bold text-neutral-200 hover:text-cyan-400 transition-colors block">
                              {p.title}
                            </Link>
                            <span className="block text-xs font-normal text-neutral-500 mt-1 max-w-sm line-clamp-1">
                              {p.description}
                            </span>
                            <div className="flex gap-2 items-center mt-1.5">
                              {p.sourceFileName ? (
                                <span className="text-[10px] font-bold text-violet-300 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">Dijital Paket Yüklendi</span>
                              ) : (
                                <span className="text-[10px] font-bold text-neutral-500 bg-neutral-900 px-2 py-0.5 rounded border border-white/5">Dosya Yok</span>
                              )}
                              <span className="text-[10px] text-neutral-500 bg-neutral-900 px-2 py-0.5 rounded border border-white/5">{p.category}</span>
                            </div>
                          </td>
                          <td className="p-5 font-semibold text-cyan-300">{formatPrice(p.price)}</td>
                          <td className="p-5">
                            {p.stockQuantity === 0 ? (
                              <span className="text-rose-500 font-bold text-xs bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20">Tükendi</span>
                            ) : (
                              <span className="text-neutral-300 font-bold">{p.stockQuantity}</span>
                            )}
                          </td>
                          <td className="p-5 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => openEditModal(p)}
                                className="p-2 text-neutral-400 hover:text-cyan-400 transition-colors border border-white/5 hover:border-cyan-500/30 rounded-lg hover:bg-cyan-500/10 cursor-pointer"
                                title="Düzenle"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => { setDeleteConfirmId(p.id); setDeleteConfirmTitle(p.title); }}
                                className="p-2 text-neutral-400 hover:text-rose-400 transition-colors border border-white/5 hover:border-rose-500/30 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                                title="Sil"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : activeTab === 'analytics' ? (
          <AdminAnalytics />
        ) : (
          <AdminDiscountCodes />
        )}

        {/* Product Modal (Add/Edit) */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="glass w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl p-6 md:p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto relative animate-scaleUp">
              
              {/* Close Button */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl md:text-2xl font-black text-neutral-100">
                {editProductId ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
              </h2>

              {formError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Ürün Adı</label>
                      <button
                        type="button"
                        onClick={handleAiGenerate}
                        disabled={aiLoading}
                        className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-500/20 to-teal-500/20 hover:from-cyan-500/30 hover:to-teal-500/30 text-cyan-300 border border-cyan-500/30 px-2 py-1 rounded transition-colors disabled:opacity-50"
                      >
                        {aiLoading ? (
                          <div className="w-3 h-3 border-t-2 border-b-2 border-cyan-300 rounded-full animate-spin"></div>
                        ) : (
                          <Sparkles className="w-3 h-3" />
                        )}
                        <span>AI İle Doldur</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ultimate Editor"
                      className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Fiyat (TL)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="299.99"
                        className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Stok Adeti</label>
                      <input
                        type="number"
                        required
                        value={stockQuantity}
                        onChange={(e) => setStockQuantity(e.target.value)}
                        placeholder="50"
                        className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Açıklama</label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ürün özelliklerini ve tanıtımını girin..."
                    className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Kategori</label>
                    <input
                      type="text"
                      list="admin-category-list"
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Örn: E-Ticaret"
                      className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                    />
                    <datalist id="admin-category-list">
                      {uniqueAdminCategories.map(cat => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Etiketler (Virgülle ayırın)</label>
                    <input
                      type="text"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      placeholder="Örn: React, Node.js, API"
                      className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Lisans Süresi (Ay)</label>
                    <input
                      type="number"
                      required
                      value={licenseDurationMonths}
                      onChange={(e) => setLicenseDurationMonths(e.target.value)}
                      placeholder="12"
                      className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-emerald-400/80">Desteklenen Özellikler</label>
                    <textarea
                      rows={3}
                      value={supportedFeatures}
                      onChange={(e) => setSupportedFeatures(e.target.value)}
                      placeholder="Virgülle ayırın. Örn: Hızlı kurulum, 7/24 Destek"
                      className="bg-neutral-900 border border-white/5 focus:border-emerald-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700 resize-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-rose-400/80">Desteklenmeyen Özellikler</label>
                    <textarea
                      rows={3}
                      value={unsupportedFeatures}
                      onChange={(e) => setUnsupportedFeatures(e.target.value)}
                      placeholder="Virgülle ayırın. Örn: Eski sürümler, Çoklu dil"
                      className="bg-neutral-900 border border-white/5 focus:border-rose-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700 resize-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Desteklenen Platformlar</label>
                  <div className="flex gap-4 items-center mt-1">
                    {['Windows', 'Mac', 'Linux', 'Diğer'].map((plat) => (
                      <label key={plat} className="flex items-center gap-2 cursor-pointer text-sm text-neutral-300">
                        <input
                          type="checkbox"
                          checked={supportedPlatforms.includes(plat)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSupportedPlatforms([...supportedPlatforms, plat]);
                            } else {
                              setSupportedPlatforms(supportedPlatforms.filter(p => p !== plat));
                            }
                          }}
                          className="rounded border-white/10 bg-neutral-900 text-cyan-500 focus:ring-cyan-500/50"
                        />
                        {plat}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Existing media management */}
                {editProductId && existingMedia.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                      Mevcut Medyalar (İşaretliler Korunacaktır)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {existingMedia.map((media) => (
                        <div
                          key={media.id}
                          onClick={() => handleToggleKeepMedia(media.id)}
                          className={`relative border rounded-xl overflow-hidden aspect-video bg-neutral-900 flex items-center justify-center cursor-pointer transition-all ${
                            keepMediaIds.includes(media.id)
                              ? 'border-cyan-500 opacity-100'
                              : 'border-white/5 opacity-30 line-through'
                          }`}
                        >
                          {media.mediaType === 'Image' ? (
                            <img src={getMediaUrl(media.filePath)} className="w-full h-full object-cover" />
                          ) : (
                            <div className="flex flex-col items-center text-xs text-neutral-400 gap-1">
                              <VideoIcon className="w-5 h-5 text-cyan-400" />
                              <span>Video</span>
                            </div>
                          )}
                          {media.mediaType === 'Image' && keepMediaIds.includes(media.id) && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMainImageId(media.id);
                                setMainImageIndex(-1); // Reset index for new uploads
                              }}
                              className={`absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                                mainImageId === media.id
                                  ? 'bg-cyan-600 border-cyan-500 text-white'
                                  : 'bg-neutral-950/80 border-white/10 hover:border-cyan-500/45 text-neutral-300 hover:text-white'
                              }`}
                            >
                              {mainImageId === media.id ? 'Kapak Fotoğrafı' : 'Kapak Yap'}
                            </button>
                          )}
                          {/* Move Left / Right buttons */}
                          {keepMediaIds.includes(media.id) && (
                            <div className="absolute top-2 left-2 flex gap-1.5 bg-neutral-950/85 p-1 px-1.5 rounded-lg border border-white/5 backdrop-blur-md text-[10px] font-bold text-neutral-300">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const idx = existingMedia.findIndex(m => m.id === media.id);
                                  handleMoveMedia(idx, 'left');
                                }}
                                className="hover:text-cyan-400 disabled:opacity-30 cursor-pointer"
                                disabled={existingMedia.findIndex(m => m.id === media.id) === 0}
                                title="Öne Al"
                              >
                                &larr;
                              </button>
                              <span className="text-neutral-500">|</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const idx = existingMedia.findIndex(m => m.id === media.id);
                                  handleMoveMedia(idx, 'right');
                                }}
                                className="hover:text-cyan-400 disabled:opacity-30 cursor-pointer"
                                disabled={existingMedia.findIndex(m => m.id === media.id) === existingMedia.length - 1}
                                title="Arkaya Al"
                              >
                                &rarr;
                              </button>
                            </div>
                          )}
                          <div className="absolute top-2 right-2 bg-neutral-950/70 p-1.5 rounded-full border border-white/5">
                            <input
                              type="checkbox"
                              checked={keepMediaIds.includes(media.id)}
                              readOnly
                              className="w-3.5 h-3.5 accent-cyan-500 pointer-events-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* File Upload Selector */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Yeni Medya Dosyaları Yükle (Görsel veya Video)
                  </label>
                  <div className="border-2 border-dashed border-white/10 hover:border-cyan-500/35 rounded-xl p-6 text-center cursor-pointer transition-colors relative hover:bg-white/5 flex flex-col items-center justify-center gap-2">
                    <ImageIcon className="w-8 h-8 text-neutral-500" />
                    <span className="text-xs text-neutral-400">Dosyaları seçmek için tıklayın</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                  {selectedFiles.length > 0 && (
                    <div className="flex flex-col gap-1.5 mt-2 bg-neutral-900 border border-white/5 p-4 rounded-xl">
                      <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                        Seçilen Dosyalar ({selectedFiles.length} Adet)
                      </span>
                      <div className="flex flex-col gap-1 text-xs">
                        {selectedFiles.map((file, idx) => (
                          <div key={idx} className="flex justify-between items-center text-neutral-300 py-1 border-b border-white/5 last:border-b-0">
                            <span className="truncate max-w-[200px]">{file.name}</span>
                            <div className="flex items-center gap-2">
                              {/* Option to set as Main Cover */}
                              {!file.type.startsWith('video/') && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMainImageIndex(idx);
                                    setMainImageId(null);
                                  }}
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                                    mainImageIndex === idx
                                      ? 'bg-cyan-600/25 border-cyan-500 text-cyan-400'
                                      : 'border-white/10 hover:border-cyan-500/40 text-neutral-500 hover:text-neutral-300'
                                  }`}
                                >
                                  Kapak Yap
                                </button>
                              )}
                              <span className="text-[10px] text-neutral-500 uppercase">
                                {file.type.startsWith('video/') ? 'Video' : 'Görsel'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveSelectedFile(idx)}
                                className="text-neutral-500 hover:text-rose-400 transition-colors p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Secure Software Package File Selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Güvenli Yazılım Paketi (ZIP/RAR)
                  </label>
                  {editProductId && hasSourceFile && !deleteSourceFile ? (
                    <div className="flex items-center justify-between bg-violet-950/15 border border-violet-500/20 p-4 rounded-xl">
                      <div className="flex items-center gap-2 text-xs text-violet-300">
                        <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse"></div>
                        <span><strong>Mevcut dosya aktif:</strong> {title.replace(/\s+/g, '_')}_yazilim_paketi.zip</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDeleteSourceFile(true)}
                        className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors border border-rose-500/10 hover:border-rose-500/25 bg-rose-500/5 hover:bg-rose-500/10 px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        Dosyayı Değiştir / Sil
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <div className="border-2 border-dashed border-white/10 hover:border-violet-500/35 rounded-xl p-6 text-center cursor-pointer transition-colors relative hover:bg-white/5 flex flex-col items-center justify-center gap-2">
                        <Sparkles className="w-8 h-8 text-violet-400" />
                        <span className="text-xs text-neutral-400">
                          {sourceFile ? `Seçilen Dosya: ${sourceFile.name}` : "Yazılım dosya paketini seçmek için tıklayın (.zip, .rar vb.)"}
                        </span>
                        <input
                          type="file"
                          accept=".zip,.rar,.7z,.tar,.gz,.msi,.exe,.dmg,.pdf"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setSourceFile(e.target.files[0]);
                            }
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </div>
                      {editProductId && deleteSourceFile && (
                        <div className="flex justify-between items-center text-xs text-amber-400 bg-amber-500/5 border border-amber-500/10 p-3 rounded-xl">
                          <span>Mevcut yazılım dosyası silinecek veya yenisiyle değiştirilecektir.</span>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteSourceFile(false);
                              setSourceFile(null);
                            }}
                            className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 hover:text-white"
                          >
                            Geri Al
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="h-px bg-white/5 my-1"></div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800/50 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-cyan-600/10 cursor-pointer flex items-center justify-center gap-2"
                >
                  {formLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  ) : (
                    'Ürünü Kaydet'
                  )}
                </button>
              </form>

            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass max-w-md w-full rounded-2xl border border-rose-500/20 shadow-2xl p-6 md:p-8 relative overflow-hidden animate-scaleUp flex flex-col gap-6 text-center">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-rose-500 to-red-600"></div>

              <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center mx-auto text-rose-400">
                <Trash2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-2">Ürünü Sil</h3>
                <p className="text-neutral-400 text-sm leading-relaxed">
                  <strong className="text-neutral-200">{deleteConfirmTitle}</strong> ürününü silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => { setDeleteConfirmId(null); setDeleteConfirmTitle(''); }}
                  className="flex-1 bg-neutral-900 border border-white/5 hover:bg-neutral-800 text-neutral-300 py-3 rounded-xl font-semibold transition-colors cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const id = deleteConfirmId;
                    setDeleteConfirmId(null);
                    setDeleteConfirmTitle('');
                    await handleDeleteProduct(id);
                  }}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-rose-600/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  Evet, Sil
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
