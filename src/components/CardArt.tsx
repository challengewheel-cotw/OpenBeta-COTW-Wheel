import React, { useState, useEffect } from 'react';
import {
  BIOME_IMAGES,
  BIOME_TINTS,
  Reserve,
  TYPE_ACCENTS,
  Weapon,
  WeaponAction,
  legacySlugify,
  slugify,
} from '../data/gameData';
import { CustomImageRecord } from '../utils/imageStore';
import { DEFAULT_WIKI_IMAGES, WikiCacheEntry, isBadWeaponImageUrl } from '../utils/wikiImages';

export type WheelItem =
  | { kind: 'reserve'; data: Reserve }
  | { kind: 'weapon'; data: Weapon }
  | { kind: 'challenge'; text: string; handicap?: string };

interface CardArtProps {
  item: WheelItem;
  customImages: Record<string, CustomImageRecord>;
  wikiCache: Record<string, WikiCacheEntry>;
  className?: string;
  compact?: boolean;
}

export function resolveItemImage(
  item: WheelItem,
  customImages: Record<string, CustomImageRecord>,
  wikiCache: Record<string, WikiCacheEntry>
): { url: string | null; source: 'custom' | 'wiki' | 'fallback' } {
  if (item.kind === 'challenge') return { url: null, source: 'fallback' };
  const key = slugify(item.data.name);
  const legKey = legacySlugify(item.data.name);
  const custom = customImages[key] || customImages[legKey];
  if (custom?.url) return { url: custom.url, source: 'custom' };
  const wiki = wikiCache[key] || wikiCache[legKey];
  if (wiki?.url && (item.kind !== 'weapon' || !isBadWeaponImageUrl(wiki.url))) {
    return { url: wiki.url, source: 'wiki' };
  }
  const def = DEFAULT_WIKI_IMAGES[key] || DEFAULT_WIKI_IMAGES[legKey];
  if (def && (item.kind !== 'weapon' || !isBadWeaponImageUrl(def))) {
    return { url: def, source: 'wiki' };
  }
  return { url: null, source: 'fallback' };
}

function WeaponSilhouetteSvg({ action, color }: { action: WeaponAction; color: string }) {
  // Distinctive crisp tactical silhouettes per weapon action family
  const shape = (() => {
    switch (action) {
      case 'bolt':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 66 L44 59 L62 61 L62 72 L46 72 L36 86 L18 85 L12 73 Z" opacity="0.92" />
            <rect x="61" y="57" width="44" height="12" rx="2" />
            <rect x="105" y="60" width="82" height="4.5" rx="1.2" />
            <path d="M77 65 L84 74" strokeWidth="3" fill="none" />
            <circle cx="85" cy="75" r="2.8" />
            {/* Rifle scope */}
            <rect x="64" y="42" width="46" height="8.5" rx="4" />
            <path d="M58 40 L67 42 L67 51 L58 53 Z" />
            <path d="M107 43 L118 40 L118 53 L107 50 Z" />
            <rect x="70" y="50.5" width="4" height="7" />
            <rect x="97" y="50.5" width="4" height="7" />
            {/* Trigger guard */}
            <path d="M54 72 Q58 80 65 72" strokeWidth="2.2" fill="none" />
          </g>
        );
      case 'lever':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 66 L48 59 L64 60 L64 71 L46 72 L32 87 L16 86 L12 74 Z" opacity="0.92" />
            <rect x="64" y="56" width="38" height="13" rx="2" />
            <rect x="102" y="57.5" width="82" height="5" rx="1" />
            <rect x="102" y="64" width="76" height="4" rx="1" opacity="0.72" />
            {/* Iconic lever loop */}
            <path d="M62 71 C52 80, 56 89, 73 84 C79 82, 81 74, 72 70" strokeWidth="3" fill="none" />
            <rect x="176" y="53" width="3.5" height="5" />
          </g>
        );
      case 'semi':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            {/* Tactical/modern rifle profile */}
            <path d="M14 56 L48 56 L48 74 L30 74 L14 82 Z" />
            <rect x="48" y="58" width="16" height="7" />
            <rect x="64" y="52" width="46" height="16" rx="2" />
            <rect x="110" y="54" width="40" height="12" rx="1.5" />
            <rect x="150" y="57" width="38" height="4.5" rx="1" />
            {/* Pistol grip + magazine */}
            <path d="M64 68 L74 68 L69 89 L59 88 Z" />
            <path d="M84 68 L98 68 L101 86 L87 86 Z" opacity="0.88" />
            {/* Low optic rail */}
            <rect x="68" y="45" width="36" height="7" rx="1.5" />
            <rect x="75" y="38" width="22" height="7" rx="3" />
          </g>
        );
      case 'break':
      case 'muzzle':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 68 L50 60 L66 61 L66 72 L46 73 L34 87 L16 86 Z" opacity="0.92" />
            <rect x="66" y="57" width="28" height="13" rx="2" />
            <rect x="94" y="59" width="90" height="5" rx="1" />
            <rect x="94" y="65.5" width="60" height="3.2" rx="1" opacity="0.65" />
            {action === 'muzzle' && (
              <>
                <rect x="94" y="69.5" width="84" height="2" opacity="0.55" />
                <path d="M62 56 Q59 48 66 47" strokeWidth="2.6" fill="none" />
              </>
            )}
            <path d="M55 72 Q60 80 66 72" strokeWidth="2.2" fill="none" />
          </g>
        );
      case 'double':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 68 L50 60 L66 60 L66 72 L46 73 L32 88 L15 86 Z" opacity="0.92" />
            <rect x="66" y="55" width="30" height="15" rx="2" />
            <rect x="96" y="56" width="92" height="5.5" rx="1" />
            <rect x="96" y="63" width="92" height="5.5" rx="1" opacity="0.82" />
            <rect x="98" y="69.5" width="28" height="5.5" rx="2" opacity="0.7" />
            <path d="M56 72 Q61 81 69 72" strokeWidth="2.2" fill="none" />
          </g>
        );
      case 'pump':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 67 L50 59 L64 60 L64 72 L46 73 L32 87 L15 85 Z" opacity="0.92" />
            <rect x="64" y="55" width="36" height="15" rx="2" />
            <rect x="100" y="56" width="88" height="5.5" rx="1" />
            <rect x="100" y="63" width="66" height="4.5" rx="1" opacity="0.65" />
            {/* Ribbed pump forend */}
            <rect x="114" y="63.5" width="34" height="9.5" rx="3" />
            <path d="M120 65 V72 M126 65 V72 M132 65 V72 M138 65 V72" stroke="#111" strokeWidth="1.2" opacity="0.4" />
          </g>
        );
      case 'revolver':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            {/* Heavy revolver frame */}
            <path d="M54 58 L70 57 L64 89 L42 89 C41 75, 48 67, 54 58 Z" />
            <rect x="66" y="42" width="40" height="18" rx="2.5" />
            <rect x="74" y="44" width="22" height="14" rx="2" opacity="0.78" />
            <rect x="106" y="42" width="54" height="9" rx="1.5" />
            <rect x="106" y="52" width="44" height="5" rx="1.5" opacity="0.65" />
            <path d="M58 43 L66 47 L63 40 Z" />
            <path d="M72 60 Q79 74 91 61" strokeWidth="2.8" fill="none" />
          </g>
        );
      case 'pistol':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <rect x="52" y="38" width="90" height="15" rx="2.5" />
            <rect x="142" y="43" width="14" height="7" rx="1" opacity="0.75" />
            <path d="M58 53 L86 53 L80 90 L52 90 Z" />
            <path d="M84 53 L126 53 L126 60 L84 60 Z" opacity="0.82" />
            <path d="M85 60 Q95 74 109 60" strokeWidth="2.8" fill="none" />
            <path d="M58 41 V50 M63 41 V50 M68 41 V50" stroke="#111" strokeWidth="1.4" opacity="0.4" />
          </g>
        );
      case 'compound':
        return (
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M80 14 Q146 60 80 106" strokeWidth="5.5" />
            <line x1="80" y1="14" x2="80" y2="106" strokeWidth="1.8" opacity="0.7" />
            <line x1="76" y1="16" x2="108" y2="102" strokeWidth="1.1" opacity="0.45" />
            <circle cx="80" cy="15" r="7" fill="currentColor" stroke="none" />
            <circle cx="80" cy="105" r="7" fill="currentColor" stroke="none" />
            {/* Arrow */}
            <line x1="34" y1="60" x2="160" y2="60" strokeWidth="2.8" />
            <path d="M166 60 L152 53 L152 67 Z" fill="currentColor" stroke="none" />
            <path d="M34 60 L46 53 M34 60 L46 67" strokeWidth="2.5" />
          </g>
        );
      case 'recurve':
        return (
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M78 14 C122 24, 134 48, 128 60 C134 72, 122 96, 78 106" strokeWidth="5.5" />
            <line x1="78" y1="14" x2="78" y2="106" strokeWidth="1.8" opacity="0.7" />
            <line x1="36" y1="60" x2="162" y2="60" strokeWidth="2.8" />
            <path d="M168 60 L154 53 L154 67 Z" fill="currentColor" stroke="none" />
            <path d="M36 60 L48 53 M36 60 L48 67" strokeWidth="2.5" />
          </g>
        );
      case 'crossbow':
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 66 L138 56 L138 66 L18 76 Z" />
            <path d="M18 70 L32 88 L46 86 L36 72 Z" opacity="0.88" />
            <path d="M118 22 Q166 60 118 98" strokeWidth="5.5" fill="none" />
            <line x1="118" y1="22" x2="118" y2="98" strokeWidth="1.8" opacity="0.7" />
            <rect x="76" y="43" width="32" height="8" rx="3" />
            <line x1="138" y1="60" x2="174" y2="60" strokeWidth="2.6" />
            <path d="M178 60 L166 55 L166 65 Z" />
          </g>
        );
      case 'airgun':
      default:
        return (
          <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 66 L50 58 L66 60 L66 72 L46 73 L34 86 L16 85 Z" opacity="0.92" />
            <rect x="66" y="56" width="42" height="12" rx="2" />
            <rect x="108" y="58" width="76" height="5" rx="1" />
            <rect x="108" y="65" width="54" height="7" rx="3.5" opacity="0.78" />
            <rect x="72" y="44" width="36" height="7.5" rx="3" />
            <rect x="78" y="51.5" width="3.5" height="6" />
            <rect x="96" y="51.5" width="3.5" height="6" />
          </g>
        );
    }
  })();

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 38%, ${color}42 0%, #141916 74%, #0b0e0c 100%)`,
      }}
    >
      {/* Subtle hairline blueprint grid */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]"
        viewBox="0 0 200 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 30 H200 M0 60 H200 M0 90 H200 M40 0 V120 M80 0 V120 M120 0 V120 M160 0 V120"
          stroke={color}
          strokeWidth="0.6"
          fill="none"
        />
      </svg>
      <svg
        viewBox="0 0 200 120"
        className="relative z-10 h-[76%] w-[86%] drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
        style={{ color: '#e8e4da' }}
        aria-hidden="true"
      >
        {shape}
      </svg>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1"
        style={{ backgroundColor: color }}
      />
    </div>
  );
}

export const CardArt: React.FC<CardArtProps> = ({
  item,
  customImages,
  wikiCache,
  className = '',
  compact = false,
}) => {
  const { url, source } = resolveItemImage(item, customImages, wikiCache);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [url]);

  if (item.kind === 'challenge') {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#2a2417] via-[#1a1d17] to-[#111511] ${className}`}
      >
        <svg
          viewBox="0 0 120 120"
          className={`${compact ? 'h-12 w-12' : 'h-20 w-20'} text-[var(--brass)]`}
          fill="none"
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="42" stroke="currentColor" strokeWidth="3" opacity="0.45" />
          <circle cx="60" cy="60" r="27" stroke="currentColor" strokeWidth="3.5" opacity="0.8" />
          <circle cx="60" cy="60" r="10" fill="currentColor" />
          <path d="M60 8 V26 M60 94 V112 M8 60 H26 M94 60 H112" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  const showRemoteOrCustom = Boolean(url && !imgFailed);

  if (item.kind === 'reserve') {
    const reserve = item.data;
    const fallbackBg = BIOME_IMAGES[reserve.biome] || BIOME_IMAGES.f;
    const isTransparentEmblem =
      showRemoteOrCustom && source === 'wiki' && /\.(png|webp)(\?|$)/i.test(url!);
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#121713] ${className}`}>
        {(isTransparentEmblem || !showRemoteOrCustom) && (
          <img
            src={fallbackBg}
            alt=""
            aria-hidden="true"
            loading="lazy"
            draggable={false}
            className={`h-full w-full object-cover select-none ${
              isTransparentEmblem ? 'scale-105 opacity-75 blur-[1px]' : ''
            }`}
          />
        )}
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${
            showRemoteOrCustom && source === 'custom'
              ? 'from-black/55 via-transparent to-transparent'
              : BIOME_TINTS[reserve.biome]
          }`}
        />
        {showRemoteOrCustom && (
          <img
            src={url!}
            alt={reserve.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            draggable={false}
            onError={() => {
              if (showRemoteOrCustom) setImgFailed(true);
            }}
            className={
              isTransparentEmblem
                ? 'relative z-10 h-full w-full object-contain p-1.5 drop-shadow-[0_4px_12px_rgba(0,0,0,0.75)] select-none'
                : 'relative z-10 h-full w-full object-cover select-none'
            }
          />
        )}
      </div>
    );
  }

  // Weapon card
  const weapon = item.data;
  const accent = TYPE_ACCENTS[weapon.type];
  if (showRemoteOrCustom) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accent}38 0%, #171c19 72%, #0e110f 100%)`,
        }}
      >
        <img
          src={url!}
          alt={weapon.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="h-[88%] w-[92%] object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] select-none"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1"
          style={{ backgroundColor: accent }}
        />
      </div>
    );
  }

  return (
    <div className={`h-full w-full ${className}`}>
      <WeaponSilhouetteSvg action={weapon.action} color={accent} />
    </div>
  );
};
