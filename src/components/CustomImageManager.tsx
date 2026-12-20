import React, { useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  ImagePlus,
  Link2,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Reserve, WEAPONS, getWikiSearchUrl, slugify } from '../data/gameData';
import { Translations } from '../data/i18n';
import { ExtraTranslations } from '../data/extraI18n';
import { CustomImageRecord } from '../utils/imageStore';
import { WikiCacheEntry } from '../utils/wikiImages';
import { CardArt, WheelItem, resolveItemImage } from './CardArt';

interface CustomImageManagerProps {
  t: Translations;
  x: ExtraTranslations;
  allReserves: Reserve[];
  customImages: Record<string, CustomImageRecord>;
  wikiCache: Record<string, WikiCacheEntry>;
  wikiLoading: boolean;
  wikiProgress: { done: number; total: number } | null;
  wikiFeedback: string;
  onFetchWikiAll: () => void;
  onRetryMissingWiki: () => void;
  onResetWikiCache: () => void;
  onBulkUpload: (files: FileList | File[]) => Promise<{ ok: number; bad: string[] }>;
  onUploadSingle: (slug: string, file: File) => Promise<void>;
  onSaveUrl: (slug: string, url: string) => Promise<void>;
  onDeleteSingle: (slug: string) => Promise<void>;
  onClearAllCustom: () => Promise<void>;
}

export const CustomImageManager: React.FC<CustomImageManagerProps> = ({
  t,
  x,
  allReserves,
  customImages,
  wikiCache,
  wikiLoading,
  wikiProgress,
  wikiFeedback,
  onFetchWikiAll,
  onRetryMissingWiki,
  onResetWikiCache,
  onBulkUpload,
  onUploadSingle,
  onSaveUrl,
  onDeleteSingle,
  onClearAllCustom,
}) => {
  const [filter, setFilter] = useState<'all' | 'custom' | 'missing'>('all');
  const [query, setQuery] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState('');
  const bulkInputRef = useRef<HTMLInputElement | null>(null);
  const singleInputRef = useRef<HTMLInputElement | null>(null);
  const pendingSingleSlugRef = useRef<string | null>(null);

  const catalog: WheelItem[] = useMemo(
    () => [
      ...allReserves.map((data) => ({ kind: 'reserve' as const, data })),
      ...WEAPONS.map((data) => ({ kind: 'weapon' as const, data })),
    ],
    [allReserves]
  );

  const customCount = useMemo(
    () =>
      catalog.filter((it) => {
        if (it.kind === 'challenge') return false;
        return Boolean(customImages[slugify(it.data.name)]?.url);
      }).length,
    [catalog, customImages]
  );

  const wikiHitCount = useMemo(
    () =>
      catalog.filter((it) => {
        if (it.kind === 'challenge') return false;
        const sl = slugify(it.data.name);
        return !customImages[sl]?.url && Boolean(wikiCache[sl]?.url);
      }).length,
    [catalog, customImages, wikiCache]
  );

  const q = query.trim().toLowerCase();
  const filteredCatalog = useMemo(
    () =>
      catalog.filter((it) => {
        if (it.kind === 'challenge') return false;
        const { source } = resolveItemImage(it, customImages, wikiCache);
        if (filter === 'custom' && source !== 'custom' && source !== 'wiki') return false;
        if (filter === 'missing' && (source === 'custom' || source === 'wiki')) return false;
        if (!q) return true;
        return it.data.name.toLowerCase().includes(q);
      }),
    [catalog, customImages, wikiCache, filter, q]
  );

  const handleBulkFiles = async (files: FileList | File[]) => {
    const res = await onBulkUpload(files);
    setFeedback(t.matchSuccess(res.ok, res.bad));
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleBulkFiles(e.dataTransfer.files);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">
            {t.imagesTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{t.imagesDesc}</p>
          <p className="mt-1.5 max-w-2xl text-xs text-[var(--ink-muted)] opacity-85">
            {t.imagesHonorNote}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--ink)] tabular-nums">
            <span>{t.imagesLoadedSummary(customCount, catalog.length)}</span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
            <span className="text-[var(--brass)]">{t.wikiLoadedSummary(wikiHitCount)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={wikiLoading}
            onClick={onFetchWikiAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brass)] px-4 py-2 text-xs font-semibold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)] disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${wikiLoading ? 'animate-spin' : ''}`} />
            {wikiLoading && wikiProgress
              ? t.wikiFetching(wikiProgress.done, wikiProgress.total)
              : t.wikiFetchBtn}
          </button>
          <button
            type="button"
            disabled={wikiLoading}
            onClick={onRetryMissingWiki}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--brass)]/45 bg-[var(--brass)]/10 px-3 py-2 text-xs font-semibold text-[var(--brass)] transition-colors hover:bg-[var(--brass)]/20 disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${wikiLoading ? 'animate-spin' : ''}`} />
            {x.retryMissingWikiBtn}
          </button>
          <button
            type="button"
            disabled={wikiLoading}
            onClick={onResetWikiCache}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.wikiResetBtn}
          </button>
        </div>
      </div>

      {wikiFeedback && (
        <p className="rounded-lg border border-[var(--brass)]/35 bg-[var(--brass)]/10 px-3.5 py-2 text-xs font-medium text-[var(--brass)]">
          {wikiFeedback}
        </p>
      )}

      {/* Bulk Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition-colors ${
          dragActive
            ? 'border-[var(--brass)] bg-[var(--brass)]/10'
            : 'border-[var(--line)] bg-[var(--surface)]'
        }`}
      >
        <Upload className="h-6 w-6 text-[var(--brass)]" />
        <p className="mt-2 font-display text-xl font-semibold text-[var(--ink)]">
          {t.dropzoneTitle}
        </p>
        <p className="mt-1 max-w-xl text-xs text-[var(--ink-muted)]">{t.dropzoneHint}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => bulkInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)]"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            {t.chooseFilesBtn}
          </button>
          {customCount > 0 && (
            <button
              type="button"
              onClick={async () => {
                await onClearAllCustom();
                setFeedback(t.clearedAllMsg);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-4 py-2 text-xs font-medium text-[var(--miss)] transition-colors hover:bg-[var(--miss-bg)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.clearImagesBtn}
            </button>
          )}
        </div>
        {feedback && <p className="mt-3 text-xs font-medium text-[var(--brass)]">{feedback}</p>}

        <input
          ref={bulkInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={async (e) => {
            if (e.target.files?.length) {
              await handleBulkFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />
        <input
          ref={singleInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            const slug = pendingSingleSlugRef.current;
            if (file && slug) {
              await onUploadSingle(slug, file);
            }
            e.target.value = '';
            pendingSingleSlugRef.current = null;
          }}
        />
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-alt)] p-1 self-start">
          {(['all', 'custom', 'missing'] as const).map((tab) => {
            const label =
              tab === 'all'
                ? t.filterAll
                : tab === 'custom'
                  ? t.filterCustomOnly
                  : t.filterMissingOnly;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] py-2 pr-8 pl-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Visual Catalog Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredCatalog.map((it) => {
          if (it.kind === 'challenge') return null;
          const slug = slugify(it.data.name);
          const { source } = resolveItemImage(it, customImages, wikiCache);
          const sourceLabel =
            source === 'custom'
              ? t.sourceCustom
              : source === 'wiki'
                ? t.sourceWiki
                : t.sourceDefault;
          const isEditingUrl = editingSlug === slug;

          return (
            <div
              key={`${it.kind}-${slug}`}
              className="flex flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]"
            >
              <div className="h-28 w-full overflow-hidden">
                <CardArt item={it} customImages={customImages} wikiCache={wikiCache} compact />
              </div>
              <div className="flex flex-1 flex-col p-3">
                <p className="font-display truncate text-lg font-semibold leading-tight text-[var(--ink)]">
                  {it.data.name}
                </p>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
                  {it.kind === 'reserve' ? t.filterReserves : t.typeNames[it.data.type]} ·{' '}
                  {t.classShort} {it.data.classes.replace('-', '–')} ·{' '}
                  <span className={source === 'fallback' ? '' : 'text-[var(--brass)]'}>
                    {sourceLabel}
                  </span>
                </p>

                {isEditingUrl ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const clean = urlDraft.trim();
                      if (!clean) return;
                      await onSaveUrl(slug, clean);
                      setEditingSlug(null);
                      setUrlDraft('');
                    }}
                    className="mt-2.5 flex items-center gap-1.5"
                  >
                    <input
                      type="url"
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      placeholder={t.pasteUrlPlaceholder}
                      autoFocus
                      className="min-w-0 flex-1 rounded border border-[var(--line)] bg-[var(--canvas)] px-2 py-1 text-xs text-[var(--ink)]"
                    />
                    <button
                      type="submit"
                      className="rounded bg-[var(--brass)] px-2.5 py-1 text-xs font-semibold text-[var(--brass-ink)]"
                    >
                      {t.saveUrlBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlug(null);
                        setUrlDraft('');
                      }}
                      className="rounded border border-[var(--line)] p-1 text-[var(--ink-muted)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </form>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        pendingSingleSlugRef.current = slug;
                        singleInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1 rounded border border-[var(--line)] bg-[var(--canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                    >
                      <Upload className="h-3 w-3" />
                      {t.uploadSingleBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlug(slug);
                        setUrlDraft(customImages[slug]?.source === 'url' ? customImages[slug].url : '');
                      }}
                      className="inline-flex items-center gap-1 rounded border border-[var(--line)] bg-[var(--canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                      title={t.pasteUrlPlaceholder}
                    >
                      <Link2 className="h-3 w-3" />
                      URL
                    </button>
                    {source === 'custom' && (
                      <button
                        type="button"
                        onClick={() => onDeleteSingle(slug)}
                        className="inline-flex items-center gap-1 rounded border border-[var(--line)] bg-[var(--canvas)] px-2 py-1 text-[11px] font-medium text-[var(--miss)] hover:bg-[var(--miss-bg)]"
                        title={t.resetImgBtn}
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    )}
                    <a
                      href={getWikiSearchUrl(it.data.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)] hover:text-[var(--brass)]"
                      title={t.wikiLinkLabel}
                    >
                      <ExternalLink className="h-3 w-3" />
                      Wiki
                    </a>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
