// Hand-written (not generated): a screenshot / looping-clip gallery shared by the Desktop and VS Code pages.
// Each item is { src, kind: 'img' | 'video', poster?, title, caption }. Clicking a thumbnail swaps the stage.
import { h } from 'preact';
import { useState, useRef, useEffect } from 'preact/hooks';

export default function ShotGallery({ id, label, title, accent, sub, items, aspect }) {
  const [i, setI] = useState(0);
  const cur = items[i];
  const vid = useRef(null);
  useEffect(() => { if (vid.current) { try { vid.current.load(); vid.current.play().catch(() => {}); } catch (_) {} } }, [i]);
  const ratio = aspect || '16 / 9';
  return h('section', { id, style: 'max-width: 1236px; margin: 0 auto; padding: 150px 28px 0' },
    h('div', { style: 'margin-bottom: 36px' },
      h('span', { class: 'lbl' }, label),
      h('h2', { style: 'margin: 16px 0 0; font-weight: 500; font-size: clamp(34px, 4.4vw, 54px); letter-spacing: -0.03em; line-height: 1.08' },
        title + ' ', h('span', { style: "font-family: 'Instrument Serif', serif; font-style: italic; font-weight: 400; color: var(--accent)" }, accent)),
      sub ? h('p', { style: 'margin: 14px 0 0; max-width: 640px; font-size: 17px; line-height: 1.6; color: var(--muted)' }, sub) : null),
    h('div', { style: 'border-radius: 16px; border: 1px solid var(--line); background: var(--glass); overflow: hidden; box-shadow: 0 30px 80px -30px rgba(0,0,0,.6)' },
      h('div', { style: `aspect-ratio: ${ratio}; background: #05070c; display: flex; align-items: center; justify-content: center` },
        cur.kind === 'video'
          ? h('video', { ref: vid, key: cur.src, muted: true, loop: true, autoplay: true, playsinline: true, preload: 'metadata', poster: cur.poster, 'aria-label': cur.title, style: 'width: 100%; height: 100%; object-fit: contain' },
              h('source', { src: cur.src, type: 'video/mp4' }))
          : h('img', { key: cur.src, src: cur.src, alt: cur.title, loading: 'lazy', style: 'width: 100%; height: 100%; object-fit: contain' })),
      h('div', { style: 'padding: 18px 22px; border-top: 1px solid var(--line)' },
        h('div', { style: 'font-weight: 600; font-size: 16px' }, cur.title),
        h('div', { style: 'margin-top: 4px; font-size: 14.5px; line-height: 1.55; color: var(--muted)' }, cur.caption))),
    h('div', { role: 'tablist', 'aria-label': label, style: 'margin-top: 16px; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px' },
      items.map((it, k) => h('button', {
        key: it.src, role: 'tab', 'aria-selected': k === i, onClick: () => setI(k), class: 'tb',
        style: `padding: 0; text-align: left; cursor: pointer; border-radius: 10px; overflow: hidden; background: var(--glass); color: inherit; border: 1px solid ${k === i ? 'var(--accent)' : 'var(--line)'}; opacity: ${k === i ? 1 : .78}; transition: opacity .2s, border-color .2s`,
      },
        h('img', { src: it.poster || it.src, alt: '', loading: 'lazy', style: 'display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: top' }),
        h('span', { style: 'display: block; padding: 8px 10px; font-size: 12.5px; font-weight: 500' }, it.title)))));
}
