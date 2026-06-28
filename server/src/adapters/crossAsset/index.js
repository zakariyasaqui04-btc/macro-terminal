// Selettore adapter cross-asset. CROSS_ASSET_PROVIDER nel .env decide la fonte;
// fallback automatico su Yahoo (keyless) se manca la key di Twelve Data.
import { config } from '../../config.js';
import * as yahoo from './yahoo.js';
import * as twelveData from './twelveData.js';

export function getCrossAssetAdapter() {
  if (config.crossAsset.provider === 'twelvedata') {
    if (!config.crossAsset.twelveDataKey) {
      console.warn('[crossAsset] CROSS_ASSET_PROVIDER=twelvedata ma TWELVE_DATA_API_KEY mancante → uso yahoo');
      return yahoo;
    }
    return twelveData;
  }
  return yahoo;
}

export function getQuotes() {
  return getCrossAssetAdapter().getQuotes();
}

export function crossAssetMeta() {
  return getCrossAssetAdapter().meta;
}
