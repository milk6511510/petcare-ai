import React, { useEffect, useMemo, useState } from 'react';
import { PawPrint, Sparkles, X } from 'lucide-react';
import { findBreedOption, getBreedsForSpecies } from '../data/petCatalog';
import type { Pet, PetAppearance } from '../types';
import { PetCompanion3D } from './PetCompanion3D';
import { RoundedSelect, type RoundedSelectOption } from './RoundedSelect';

export interface PetProfileSubmitPayload {
  mode: 'create' | 'edit';
  petId?: string;
  name: string;
  species: 'dog' | 'cat' | 'other';
  breed: string | null;
  weightKg: number | null;
  avatarEmoji: string;
  appearance: PetAppearance;
}

interface PetAppearanceModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialPet?: Pet | null;
  saving?: boolean;
  onClose: () => void;
  onSave: (payload: PetProfileSubmitPayload) => Promise<void> | void;
}

const SPECIES_OPTIONS: RoundedSelectOption[] = [
  { value: 'dog', label: '🐶 狗狗（含邊牧多毛色、柴犬、哈士奇、柯基、法鬥等）' },
  { value: 'cat', label: '🐱 貓咪（含英短、藍貓、賓士、虎斑、三花、布偶等）' },
  { value: 'other', label: '🐾 其他毛孩（兔兔、倉鼠、刺蝟、鸚鵡等 3D 公仔）' }
];

export const PetAppearanceModal: React.FC<PetAppearanceModalProps> = ({
  open,
  mode,
  initialPet,
  saving = false,
  onClose,
  onSave
}) => {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<'dog' | 'cat' | 'other'>('dog');
  const [selectedBreedId, setSelectedBreedId] = useState<string>('border-collie');
  const [customBreed, setCustomBreed] = useState('');
  const [weightText, setWeightText] = useState('');

  useEffect(() => {
    if (!open) return;

    if (mode === 'edit' && initialPet) {
      setName(initialPet.name);
      setSpecies(initialPet.species);
      setWeightText(initialPet.weight_kg ? String(initialPet.weight_kg) : '');

      const matchedBreed = findBreedOption(initialPet.species, initialPet.breed, initialPet.appearance?.breedId);
      if (matchedBreed) {
        setSelectedBreedId(matchedBreed.id);
        setCustomBreed('');
      } else {
        setSelectedBreedId('custom');
        setCustomBreed(initialPet.breed || '');
      }
    } else {
      setName('');
      setSpecies('dog');
      setSelectedBreedId('border-collie');
      setCustomBreed('');
      setWeightText('');
    }
  }, [open, mode, initialPet]);

  const breedOptions: RoundedSelectOption[] = useMemo(() => {
    const list = getBreedsForSpecies(species).map((b) => ({
      value: b.id,
      label: b.label,
      group: b.group,
      swatchColor: b.defaultPrimary
    }));
    list.push({
      value: 'custom',
      label: '✏️ 自行輸入品種（自訂填寫）',
      group: '自訂',
      swatchColor: '#D88342'
    });
    return list;
  }, [species]);

  const activeBreedObj = useMemo(() => {
    if (selectedBreedId === 'custom') return null;
    return getBreedsForSpecies(species).find((b) => b.id === selectedBreedId) || null;
  }, [species, selectedBreedId]);

  const effectiveBreedText =
    selectedBreedId === 'custom'
      ? customBreed.trim() || null
      : activeBreedObj?.label || null;

  const previewAppearance: PetAppearance = {
    breedId: selectedBreedId !== 'custom' ? selectedBreedId : undefined,
    primaryColor: activeBreedObj?.defaultPrimary || (species === 'cat' ? '#EB974A' : '#D88342'),
    secondaryColor: activeBreedObj?.defaultSecondary || '#FAF6F0',
    pattern: activeBreedObj?.defaultPattern || 'bicolor',
    collarColor: 'none'
  };

  function handleSpeciesChange(nextVal: string) {
    const nextSp = (nextVal === 'cat' || nextVal === 'other' ? nextVal : 'dog') as 'dog' | 'cat' | 'other';
    setSpecies(nextSp);
    const list = getBreedsForSpecies(nextSp);
    const first = list[0];
    if (first) {
      setSelectedBreedId(first.id);
      setCustomBreed('');
    }
  }

  function handleBreedChange(nextId: string) {
    setSelectedBreedId(nextId);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const emoji = species === 'cat' ? '🐱' : species === 'other' ? '🐾' : '🐶';
    const parsedWeight = weightText.trim() ? Number(weightText) : null;
    await onSave({
      mode,
      petId: initialPet?.id,
      name: name.trim(),
      species,
      breed: effectiveBreedText,
      weightKg: parsedWeight && !Number.isNaN(parsedWeight) ? parsedWeight : null,
      avatarEmoji: emoji,
      appearance: previewAppearance
    });
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-md p-3 sm:p-5 overflow-y-auto">
      <div className="liquid-glass-strong relative my-auto w-full max-w-2xl rounded-[30px] p-5 sm:p-6 text-[var(--ink-primary)]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-white/85 p-2 text-[var(--ink-secondary)] hover:bg-white transition"
          aria-label="關閉"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-gold)] text-white shadow-md">
            <PawPrint className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">
              {mode === 'create' ? '新增毛孩・選擇品種 3D 公仔' : `編輯 ${initialPet?.name} 品種與基本資料`}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              直接套用依真實品種外型訂製的 3D 公仔原圖，零改色失真
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left Column: Live 3D Figurine Stage */}
          <div className="md:col-span-5 flex flex-col gap-3">
            <div className="flex flex-1 flex-col items-center justify-center rounded-[24px] border border-white/90 bg-white/65 p-5 shadow-inner">
              <PetCompanion3D
                species={species}
                breed={effectiveBreedText}
                appearance={previewAppearance}
                petName={name.trim() || '毛孩預覽'}
                pendingCount={0}
                doneCount={0}
                totalCount={0}
                previewOnly
              />
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 border bg-[var(--status-ok-bg)] text-[var(--status-ok)] border-[var(--status-ok-border)]">
                  ✨ 原生 3D 品種訂製公仔
                </span>
              </div>
              <p className="mt-2 text-center text-[11px] leading-relaxed text-[var(--ink-muted)]">
                每款公仔皆依品種真實外觀與毛色獨立設計，保留乾淨立體光影與細節。
              </p>
            </div>
          </div>

          {/* Right Column: Basic Info + Searchable Rounded Breed Select */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-3.5">
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">毛孩名字（必填）</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例如：邊邊、麻糬、波波"
                    className="w-full rounded-2xl border border-white/85 bg-white/90 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">體重 kg（選填）</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="120"
                    value={weightText}
                    onChange={(e) => setWeightText(e.target.value)}
                    placeholder="如 14.5"
                    className="w-full rounded-2xl border border-white/85 bg-white/90 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">物種分類</label>
                <RoundedSelect
                  value={species}
                  options={SPECIES_OPTIONS}
                  onChange={handleSpeciesChange}
                  ariaLabel="選擇物種分類"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
                  品種與毛色款式（支援搜尋或「自行輸入品種」）
                </label>
                <RoundedSelect
                  value={selectedBreedId}
                  options={breedOptions}
                  onChange={handleBreedChange}
                  searchable
                  searchPlaceholder="輸入關鍵字，如：邊牧、隕石、黑柴、英短、賓士、布偶..."
                  ariaLabel="選擇毛孩品種"
                />
                {selectedBreedId === 'custom' && (
                  <input
                    type="text"
                    value={customBreed}
                    onChange={(e) => setCustomBreed(e.target.value)}
                    placeholder="請自行輸入毛孩品種（例如：藍隕石邊牧混米克斯）"
                    className="mt-2 w-full rounded-2xl border border-[var(--brand-primary-border)] bg-white px-3.5 py-2 text-xs font-semibold outline-none focus:border-[var(--brand-primary)]"
                  />
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl bg-white/85 px-4 py-2.5 text-xs font-bold text-[var(--ink-secondary)] border border-white"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={saving || !name.trim()}
                className="flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-primary-hover)] px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-105 disabled:opacity-60"
                style={{ boxShadow: '0 8px 18px var(--brand-primary-shadow)' }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {saving ? '儲存同步中...' : mode === 'create' ? '確認新增毛孩' : '儲存毛孩資料'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

