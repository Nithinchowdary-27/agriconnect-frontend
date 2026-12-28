import React from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Sparkles,
  Upload,
  X
} from 'lucide-react';

const CONFIDENCE_STYLES = {
  high: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  medium: 'bg-amber-100 text-amber-800 border-amber-200',
  low: 'bg-slate-100 text-slate-700 border-slate-200'
};

export default function ScanResultBanner({
  previewUrl,
  scanning,
  scanResult,
  scanError,
  activeQuery,
  onSelectQuery,
  onRetake,
  onUpload,
  onClear,
  t
}) {
  if (!previewUrl && !scanning && !scanResult && !scanError) {
    return null;
  }

  const confidenceKey = scanResult?.confidence || 'low';
  const confidenceLabel =
    confidenceKey === 'high'
      ? t('search.confidenceHigh')
      : confidenceKey === 'medium'
      ? t('search.confidenceMedium')
      : t('search.confidenceLow');

  const chipTerms = scanResult
    ? Array.from(
        new Set(
          [scanResult.suggested_query, ...(scanResult.alternate_queries || [])]
            .map((v) => String(v || '').trim())
            .filter(Boolean)
        )
      )
    : [];

  return (
    <div className="p-3.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/50 flex flex-col sm:flex-row gap-3.5 items-start relative">
      <button
        type="button"
        onClick={onClear}
        className="absolute top-2.5 right-2.5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/80 transition-colors"
        title={t('search.clearScan')}
      >
        <X className="w-4 h-4" />
      </button>

      {previewUrl && (
        <img
          src={previewUrl}
          alt="Scanned product"
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-white shadow-sm shrink-0"
        />
      )}

      <div className="flex-1 min-w-0 pr-6 space-y-1.5 text-xs">
        {scanning ? (
          <div className="flex items-center gap-2 text-[#1F6F43] font-bold py-2">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{t('search.scanning')}</span>
          </div>
        ) : scanError ? (
          <div className="flex items-start gap-2 text-red-700 font-semibold py-1">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{scanError}</span>
          </div>
        ) : scanResult ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-bold text-[#1B3A2D]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {t('search.detectedLabel')}:
              </span>
              <span className="font-black text-slate-900">
                {scanResult.product_name || scanResult.suggested_query}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                  CONFIDENCE_STYLES[confidenceKey] || CONFIDENCE_STYLES.low
                }`}
              >
                {confidenceLabel}
              </span>
              {scanResult.category && (
                <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 text-[10px] font-semibold">
                  {scanResult.category}
                </span>
              )}
            </div>

            {(scanResult.brand || scanResult.active_ingredient) && (
              <div className="text-slate-600 flex flex-wrap gap-x-3 gap-y-0.5">
                {scanResult.brand && (
                  <span>
                    Brand: <strong className="text-slate-800">{scanResult.brand}</strong>
                  </span>
                )}
                {scanResult.active_ingredient && (
                  <span>
                    {t('search.activeIngredient')}:{' '}
                    <strong className="text-slate-800">
                      {scanResult.active_ingredient}
                    </strong>
                  </span>
                )}
              </div>
            )}

            {chipTerms.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  {t('search.tryAlternate')}:
                </span>
                {chipTerms.map((term) => {
                  const isActive =
                    String(activeQuery || '').trim().toLowerCase() === term.toLowerCase();
                  return (
                    <button
                      key={term}
                      type="button"
                      onClick={() => onSelectQuery(term)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        isActive
                          ? 'bg-[#1F6F43] text-white border-[#1F6F43]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50'
                      }`}
                    >
                      {term}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="text-[11px] text-slate-500 pt-0.5">
              {t('search.editQueryHint')}
            </p>
          </>
        ) : null}

        {!scanning && (onRetake || onUpload) && (
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            {onRetake && (
              <button
                type="button"
                onClick={onRetake}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold transition-colors"
              >
                <Camera className="w-3 h-3 text-amber-600" />
                <span>{t('search.retakePhoto')}</span>
              </button>
            )}
            {onUpload && (
              <button
                type="button"
                onClick={onUpload}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[11px] font-bold transition-colors"
              >
                <Upload className="w-3 h-3 text-[#1F6F43]" />
                <span>{t('search.uploadNew')}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
