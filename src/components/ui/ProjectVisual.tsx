import { useMotionPreference } from '../../hooks/useMotionPreference';
import type { ProjectDiagramKind } from '../../types/portfolio';

interface ProjectVisualProps {
  kind: ProjectDiagramKind;
  accentHex: string;
  title: string;
}

/**
 * Animated resolution-independent SVG architectural diagrams tailored per project domain.
 * Features live signal pulse animations (GPU/SVG SMIL) that pause automatically in reduced motion.
 */
export function ProjectVisual({ kind, accentHex, title }: ProjectVisualProps) {
  const { isReduced } = useMotionPreference();

  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)]"
      aria-label={`${title} architecture diagram`}
    >
      <div className="bg-engineering-grid absolute inset-0 opacity-60" />

      {kind === 'telemetry' && (
        <svg viewBox="0 0 480 270" className="relative h-full w-full" fill="none">
          <defs>
            <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={accentHex} stopOpacity="0.2" />
              <stop offset="50%" stopColor={accentHex} stopOpacity="1" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <rect x="24" y="24" width="136" height="62" rx="10" stroke="var(--border-strong)" strokeWidth="1.2" fill="var(--bg-surface)" fillOpacity="0.85" />
          <text x="38" y="48" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">IMU + THERMAL</text>
          <text x="38" y="70" fill={accentHex} fontSize="16" fontWeight="700" fontFamily="monospace">200.0 Hz</text>

          <rect x="320" y="24" width="136" height="62" rx="10" stroke="var(--border-subtle)" strokeWidth="1.2" fill="var(--bg-surface)" fillOpacity="0.85" />
          <text x="334" y="48" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">Z-SCORE GUARD</text>
          <text x="334" y="70" fill="#F59E0B" fontSize="15" fontWeight="700" fontFamily="monospace">RING BUF OK</text>

          <path
            d="M24 190 C64 190, 74 128, 108 134 C142 140, 148 214, 184 202 C220 190, 232 106, 266 112 C300 118, 314 226, 352 178 C382 140, 408 164, 456 154"
            stroke="url(#waveGrad)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M24 208 C72 184, 114 226, 166 174 C216 124, 260 220, 318 168 C370 122, 412 198, 456 184"
            stroke="var(--text-muted)"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeDasharray="5 5"
          />

          <circle cx="266" cy="112" r="5" fill="#F59E0B" />
          <circle cx="266" cy="112" r="14" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.5">
            {!isReduced && (
              <animate attributeName="r" values="8;18;8" dur="2.2s" repeatCount="indefinite" />
            )}
          </circle>

          {!isReduced && (
            <circle r="4.5" fill={accentHex}>
              <animateMotion
                dur="3.4s"
                repeatCount="indefinite"
                path="M24 190 C64 190, 74 128, 108 134 C142 140, 148 214, 184 202 C220 190, 232 106, 266 112 C300 118, 314 226, 352 178 C382 140, 408 164, 456 154"
              />
            </circle>
          )}
        </svg>
      )}

      {kind === 'sandbox' && (
        <svg viewBox="0 0 480 270" className="relative h-full w-full" fill="none">
          <rect x="30" y="34" width="176" height="198" rx="12" stroke="var(--border-subtle)" strokeWidth="1.3" fill="var(--bg-surface)" fillOpacity="0.88" />
          <rect x="274" y="34" width="176" height="198" rx="12" stroke="var(--border-subtle)" strokeWidth="1.3" fill="var(--bg-surface)" fillOpacity="0.88" />

          <rect x="46" y="54" width="90" height="8" rx="4" fill={accentHex} fillOpacity="0.7" />
          <rect x="46" y="76" width="136" height="7" rx="3.5" fill="var(--text-muted)" fillOpacity="0.45" />
          <rect x="62" y="96" width="112" height="7" rx="3.5" fill="var(--text-muted)" fillOpacity="0.35" />
          <rect x="62" y="116" width="128" height="7" rx="3.5" fill="#10B981" fillOpacity="0.65" />
          <rect x="46" y="148" width="142" height="62" rx="8" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 4" />
          <text x="58" y="176" fill={accentHex} fontSize="11" fontFamily="monospace">AST SYNC // CRDT</text>
          <text x="58" y="196" fill="var(--text-secondary)" fontSize="10" fontFamily="monospace">state_vec: v14.2</text>

          <rect x="290" y="54" width="110" height="8" rx="4" fill="#10B981" fillOpacity="0.75" />
          <rect x="290" y="76" width="140" height="7" rx="3.5" fill="var(--text-muted)" fillOpacity="0.45" />
          <rect x="306" y="96" width="116" height="7" rx="3.5" fill={accentHex} fillOpacity="0.7" />
          <rect x="290" y="140" width="144" height="70" rx="8" fill="var(--bg-surface-solid)" stroke="var(--border-subtle)" />
          <circle cx="322" cy="175" r="14" stroke={accentHex} strokeWidth="1.6" />
          <circle cx="368" cy="160" r="10" stroke="#F59E0B" strokeWidth="1.6" />
          <circle cx="404" cy="184" r="10" stroke="#10B981" strokeWidth="1.6" />
          <line x1="335" y1="169" x2="358" y2="162" stroke="var(--text-muted)" strokeWidth="1.4" />
          <line x1="335" y1="179" x2="394" y2="184" stroke="var(--text-muted)" strokeWidth="1.4" />

          <path d="M206 105 L274 105" stroke={accentHex} strokeWidth="2" strokeDasharray="4 4" />
          <path d="M274 165 L206 165" stroke="#10B981" strokeWidth="2" strokeDasharray="4 4" />
          {!isReduced && (
            <>
              <circle r="4" fill={accentHex}>
                <animateMotion dur="1.6s" repeatCount="indefinite" path="M206 105 L274 105" />
              </circle>
              <circle r="4" fill="#10B981">
                <animateMotion dur="1.6s" repeatCount="indefinite" path="M274 165 L206 165" />
              </circle>
            </>
          )}
          <circle cx="240" cy="105" r="12" fill="var(--bg-surface)" stroke={accentHex} strokeWidth="1.8" />
          <text x="234" y="109" fill={accentHex} fontSize="11" fontFamily="monospace">⇌</text>
        </svg>
      )}

      {kind === 'circuit' && (
        <svg viewBox="0 0 480 270" className="relative h-full w-full" fill="none">
          {['IF', 'ID', 'EX', 'MEM', 'WB'].map((stage, idx) => {
            const x = 32 + idx * 86;
            const isHighlighted = idx === 2 || idx === 3;
            return (
              <g key={stage}>
                <rect
                  x={x}
                  y="72"
                  width="68"
                  height="112"
                  rx="10"
                  fill="var(--bg-surface)"
                  fillOpacity="0.92"
                  stroke={isHighlighted ? accentHex : 'var(--border-subtle)'}
                  strokeWidth={isHighlighted ? '2' : '1.2'}
                />
                <text
                  x={x + 34}
                  y="102"
                  textAnchor="middle"
                  fill={isHighlighted ? accentHex : 'var(--text-primary)'}
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {stage}
                </text>
                <rect x={x + 12} y="122" width="44" height="6" rx="3" fill="var(--text-muted)" fillOpacity="0.4" />
                <rect x={x + 12} y="138" width="32" height="6" rx="3" fill={isHighlighted ? accentHex : 'var(--text-muted)'} fillOpacity="0.65" />
                {idx < 4 && (
                  <line
                    x1={x + 68}
                    y1="128"
                    x2={x + 86}
                    y2="128"
                    stroke={accentHex}
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}
          <path
            d="M324 184 L324 222 L238 222 L238 184"
            stroke="#22D3EE"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          {!isReduced && (
            <circle r="4.5" fill="#22D3EE">
              <animateMotion
                dur="1.8s"
                repeatCount="indefinite"
                path="M324 184 L324 222 L238 222 L238 184"
              />
            </circle>
          )}
          <text x="240" y="242" textAnchor="middle" fill="#22D3EE" fontSize="10" fontFamily="monospace">
            EX → EX FORWARDING PATH (ZERO STALL)
          </text>
          <text x="34" y="44" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">
            RV32I 5-STAGE DATAPATH // CYCLE 0x0E
          </text>
        </svg>
      )}

      {kind === 'transit' && (
        <svg viewBox="0 0 480 270" className="relative h-full w-full" fill="none">
          <path
            d="M48 202 C110 198, 128 118, 198 118 C258 118, 282 170, 342 146 C388 128, 408 74, 442 66"
            stroke={accentHex}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M52 84 C122 92, 160 170, 232 180 C300 190, 346 96, 434 114"
            stroke="#38BDF8"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          {!isReduced && (
            <circle r="5" fill="#F59E0B">
              <animateMotion
                dur="4.2s"
                repeatCount="indefinite"
                path="M48 202 C110 198, 128 118, 198 118 C258 118, 282 170, 342 146 C388 128, 408 74, 442 66"
              />
            </circle>
          )}
          {[
            { cx: 48, cy: 202, label: 'HOSTEL' },
            { cx: 198, cy: 118, label: 'CS BLOCK' },
            { cx: 342, cy: 146, label: 'LIBRARY' },
            { cx: 442, cy: 66, label: 'MAIN GATE' },
          ].map((node) => (
            <g key={node.label}>
              <circle cx={node.cx} cy={node.cy} r="9" fill="var(--bg-surface)" stroke={accentHex} strokeWidth="2.5" />
              <text
                x={node.cx}
                y={node.cy - 16}
                textAnchor="middle"
                fill="var(--text-primary)"
                fontSize="9.5"
                fontFamily="monospace"
              >
                {node.label}
              </text>
            </g>
          ))}
          <rect x="28" y="24" width="170" height="32" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="42" y="44" fill={accentHex} fontSize="11" fontFamily="monospace">
            OFFLINE CACHE // 38ms
          </text>
        </svg>
      )}
    </div>
  );
}
