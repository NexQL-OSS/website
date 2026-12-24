// Hand-written: a recorded NexQL Desktop session where the assistant works through a database problem.
// Made with scripts/demo (sample data with a known answer).
import { h } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

const STEPS = [
  ['The question', 'Refunds are far up this month, but the warehouse got no more returned parcels than usual. What happened, and what did it cost?'],
  ['What it found', 'Since release 4.18.0 a refund webhook answered too slowly. The payment provider sent it again, and each repeat paid the customer again: 262 refunds, 517 extra payouts, 207,105.21 in total.'],
  ['What it changed', 'Nothing, until the update was allowed. Then it marked exactly 517 rows, checked the result and gave the SQL to undo it.'],
];

export default function RefundCase() {
  const vid = useRef(null);
  useEffect(() => {
    if (vid.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) vid.current.play().catch(() => {});
  }, []);
  return h('section', { id: 'case', style: 'max-width: 1236px; margin: 0 auto; padding: 150px 28px 0' },
    h('span', { class: 'lbl' }, 'Recorded session'),
    h('h2', { style: 'margin: 16px 0 0; font-weight: 500; font-size: clamp(34px, 4.4vw, 54px); letter-spacing: -0.03em; line-height: 1.08' },
      'Two questions to find ', h('span', { style: "font-family: 'Instrument Serif', serif; font-style: italic; font-weight: 400; color: var(--accent)" }, '207,105.21 in lost refunds.')),
    h('div', { style: 'margin-top: 36px; border-radius: 16px; border: 1px solid var(--line); background: #07090d; overflow: hidden; box-shadow: 0 30px 80px -30px rgba(0,0,0,.6)' },
      h('video', { ref: vid, controls: true, muted: true, loop: true, playsinline: true, preload: 'metadata', width: 1440, height: 964, poster: '/assets/desktop/refund-case.webp', 'aria-label': 'NexQL Desktop: the assistant finds out why refunds were paid more than once, then fixes the records after approval', style: 'display: block; width: 100%; height: auto' },
        h('source', { src: '/assets/desktop/refund-case.mp4', type: 'video/mp4' }))),
    h('div', { style: 'margin-top: 28px; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 28px' },
      STEPS.map(([t, d]) => h('div', { key: t },
        h('h3', { style: 'margin: 0; font-weight: 600; font-size: 17px' }, t),
        h('p', { style: 'margin: 8px 0 0; font-size: 15.5px; line-height: 1.6; color: var(--muted)' }, d)))),
    h('p', { style: 'margin: 24px 0 0; font-size: 14px; line-height: 1.6; color: var(--faint)' },
      'Recorded in NexQL Desktop 0.3.0 with Claude Sonnet, through Claude Code. The shop and its data are made up, with a known answer we checked the result against. Waiting times are shortened and answers are enlarged. AI answers vary from run to run. ',
      h('a', { href: '/assets/desktop/refund-case.gif', style: 'color: inherit; text-decoration: underline' }, 'Open as GIF (3.3 MB)')));
}
