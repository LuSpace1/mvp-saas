import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MENU_POSITIONS, POSITION_LABELS } from './adminMenuTypes';
import type { MenuEntry, MenuPosition } from './adminMenuTypes';

function useEscapeClose(onClose: () => void) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);
}

const MINI_W = 190;
const MINI_H = 112;

function miniBarGeometry(pos: MenuPosition) {
  const T = 8;
  const M = 10;
  const S = 9;
  if (pos === 'top') return { width: MINI_W - M * 2, height: S, x: M, y: T };
  if (pos === 'bottom') return { width: MINI_W - M * 2, height: S, x: M, y: MINI_H - T - S };
  if (pos === 'left') return { width: S, height: MINI_H - M * 2, x: T, y: M };
  return { width: S, height: MINI_H - M * 2, x: MINI_W - T - S, y: M };
}

interface PositionDialogProps {
  current: MenuPosition;
  onSelect: (position: MenuPosition) => void;
  onClose: () => void;
}

/** Mini card para elegir la posición del navbar con vista previa animada. */
export function PositionDialog({ current, onSelect, onClose }: PositionDialogProps) {
  const [preview, setPreview] = useState<MenuPosition>(current);
  const geometry = miniBarGeometry(preview);
  useEscapeClose(onClose);

  return (
    <div className="move-overlay">
      <div className="move-scrim" onClick={onClose} aria-hidden="true" />
      <div className="move-card admin-glass-panel" role="dialog" aria-modal="true" aria-label="Mover">
        <div className="move-head">
          <div>
            <span className="move-eyebrow">Posición del navbar</span>
            <h4>Mover</h4>
          </div>
          <button type="button" className="glass-icon-btn" onClick={onClose} aria-label="Cerrar">
            <X className="am-ico" aria-hidden="true" />
          </button>
        </div>

        <div className="move-preview">
          <div className="mini-screen" aria-hidden="true">
            <span className="mini-block mb1" />
            <span className="mini-block mb2" />
            <span className="mini-block mb3" />
            <span className="mini-block mb4" />
            <span
              className="mini-bar"
              style={{
                width: geometry.width,
                height: geometry.height,
                transform: `translate(${geometry.x}px, ${geometry.y}px)`,
              }}
            />
          </div>
          <p className="move-preview-label">
            Vista previa <span>·</span> <strong>{POSITION_LABELS[preview]}</strong>
          </p>
        </div>

        <div
          className="move-grid"
          role="group"
          aria-label="Elegir posición del navbar"
          onMouseLeave={() => setPreview(current)}
        >
          {MENU_POSITIONS.map((pos) => (
            <button
              key={pos}
              type="button"
              className={cn(
                'move-tile',
                pos === current && 'is-current',
                pos === preview && 'is-preview',
              )}
              onMouseEnter={() => setPreview(pos)}
              onFocus={() => setPreview(pos)}
              onClick={() => onSelect(pos)}
              aria-pressed={pos === current}
              aria-label={`Mover a ${POSITION_LABELS[pos]}`}
            >
              <span className={`mini-pos pos-${pos}`} aria-hidden="true">
                <i />
              </span>
              <span className="move-tile-text">
                <strong>{POSITION_LABELS[pos]}</strong>
                <small>{pos === current ? 'Posición actual' : 'Mover aquí'}</small>
              </span>
            </button>
          ))}
        </div>

        <p className="move-note">
          Pasa el mouse por una casilla para ver la animación y haz clic para aplicar la nueva posición.
        </p>
      </div>
    </div>
  );
}

interface ReorderDialogProps {
  entries: MenuEntry[];
  onMove: (index: number, direction: -1 | 1) => void;
  onClose: () => void;
}

/** Mini card para reordenar las secciones principales del menú. */
export function ReorderDialog({ entries, onMove, onClose }: ReorderDialogProps) {
  useEscapeClose(onClose);

  return (
    <div className="move-overlay">
      <div className="move-scrim" onClick={onClose} aria-hidden="true" />
      <div className="move-card admin-glass-panel" role="dialog" aria-modal="true" aria-label="Reordenar">
        <div className="move-head">
          <div>
            <span className="move-eyebrow">Orden del menú</span>
            <h4>Reordenar</h4>
          </div>
          <button type="button" className="glass-icon-btn" onClick={onClose} aria-label="Cerrar">
            <X className="am-ico" aria-hidden="true" />
          </button>
        </div>

        <ul className="reorder-list">
          {entries.map((entry, index) => {
            const Icon = entry.icon;
            return (
              <li className="reorder-row" key={entry.id}>
                <span className="mini-circle">
                  <Icon className="am-ico" aria-hidden="true" />
                </span>
                <span className="reorder-label">{entry.label}</span>
                <button
                  type="button"
                  className="reorder-btn"
                  disabled={index === 0}
                  onClick={() => onMove(index, -1)}
                  aria-label={`Subir ${entry.label}`}
                  title="Subir"
                >
                  <ChevronUp className="am-ico" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="reorder-btn"
                  disabled={index === entries.length - 1}
                  onClick={() => onMove(index, 1)}
                  aria-label={`Bajar ${entry.label}`}
                  title="Bajar"
                >
                  <ChevronDown className="am-ico" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>

        <p className="move-note">
          Sube o baja cada sección con las flechas. El orden se aplica al instante en todas las vistas.
        </p>
      </div>
    </div>
  );
}
