import React, { CSSProperties, ReactNode, useRef } from 'react';
import { useOffscreenPause } from '../../hooks/useInView';
import '../../art/scene.css';
import './SectionFrame.css';

export type Shot = 'street' | 'voiddeck' | 'platform' | 'rooftop' | 'overpass' | 'kerb';

type Props = {
  /** section anchor id (introduction | work | projects | interests) */
  id?: string;
  /** id of the section's TitleCard, for aria-labelledby */
  labelledBy?: string;
  /** which shot of the night this is; sets the base tone and a hook for section CSS */
  shot: Shot;
  /** painted layers: <SceneLayer depth=…><SceneArt build=…/></SceneLayer> … (decorative, aria-hidden) */
  backdrop?: ReactNode;
  /** content */
  children: ReactNode;
  as?: 'section' | 'footer' | 'div';
  className?: string;
  style?: CSSProperties;
};

/**
 * A shot: a full-bleed section with painted backdrop layers (scroll parallax via CSS scroll timelines),
 * a content column above them, and data-offscreen set while it is out of view so loops inside pause.
 */
export function SectionFrame({ id, labelledBy, shot, backdrop, children, as: Tag = 'section', className, style }: Props) {
  const ref = useRef<HTMLElement>(null);
  useOffscreenPause(ref);
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} id={id} aria-labelledby={labelledBy} data-shot={shot} className={['et-frame', `et-frame--${shot}`, className].filter(Boolean).join(' ')} style={style}>
      {backdrop ? <div className="et-frame__backdrop" aria-hidden="true">{backdrop}</div> : null}
      <div className="et-frame__content">{children}</div>
    </Tag>
  );
}
