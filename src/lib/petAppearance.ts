import {
  findBreedOption,
  getBaseAssetPath,
  type BaseAssetId,
  type CoatPattern
} from '../data/petCatalog';
import type { Pet } from '../types';

export interface ResolvedPetVisual {
  baseAsset: BaseAssetId;
  baseSrc: string;
  primaryColor: string;
  secondaryColor: string;
  pattern: CoatPattern;
  collarColor: string;
  breedLabel: string;
  isDefaultNativeCoat: boolean;
  skipFurRecolor: boolean;
}

/**
 * Pure native 3D figurine resolver (color-recoloring engine removed to prevent visual artifacts).
 * Every breed directly maps to its dedicated pre-rendered transparent 3D WebP figurine.
 */
export function resolvePetVisual(pet: Pick<Pet, 'species' | 'breed' | 'appearance'>): ResolvedPetVisual {
  const species: 'dog' | 'cat' | 'other' =
    pet.species === 'cat' || pet.species === 'other' ? pet.species : 'dog';
  const breedOpt = findBreedOption(species, pet.breed, pet.appearance?.breedId);
  const fallbackAsset: BaseAssetId =
    species === 'cat' ? 'kitty' : species === 'other' ? 'other-bunny' : 'shiba';
  const baseAsset: BaseAssetId = breedOpt?.baseAsset ?? fallbackAsset;
  const baseSrc = getBaseAssetPath(baseAsset);

  return {
    baseAsset,
    baseSrc,
    primaryColor: breedOpt?.defaultPrimary ?? (species === 'cat' ? '#EB974A' : '#D88342'),
    secondaryColor: breedOpt?.defaultSecondary ?? '#FAF6F0',
    pattern: breedOpt?.defaultPattern ?? 'bicolor',
    collarColor: 'none',
    breedLabel:
      pet.breed || breedOpt?.label || (species === 'cat' ? '貓咪' : species === 'dog' ? '狗狗' : '毛孩'),
    isDefaultNativeCoat: true,
    skipFurRecolor: true
  };
}

