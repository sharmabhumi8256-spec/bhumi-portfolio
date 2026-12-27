import { useEffect, useRef, useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { SiteLayers, type View } from '../components/SiteLayers';
import { processHeading, processSteps } from '../data/process';
import { glide } from '../utils/smooth';
import './Process.css';

/** How the 3D website looks at each stage: sheets shown, how far apart, how tilted. */
const views: View[] = [
  { shown: 1, spread: 0, tilt: 0.35 },
  { shown: 2, spread: 2, tilt: 1 },
  { shown: 3, spread: 1.55, tilt: 1 },
  { shown: 4, spread: 1.2, tilt: 1 },
  { shown: 5, spread: 0.95, tilt: 0.9 },
  { shown: 4, spread: 0, tilt: 0, live: true },
];
const last = processSteps.length - 1;

/** One pinned scene. The scroll position picks the stage, and the words and the drawing both follow that one number. */
export function Process() {
  const [step, setStep] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const range = () => {
    const b = track.current!.getBoundingClientRect();
    return { top: b.top + scrollY, length: b.height - innerHeight };
  };
  useEffect(() => {
    const read = () => {
      const { top, length } = range();
      if (length > innerHeight) setStep(Math.min(last, Math.max(0, Math.floor(((scrollY - top) / length) * processSteps.length))));
    };
    read();
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', read);
    return () => { removeEventListener('scroll', read); removeEventListener('resize', read); };
  }, []);
  const open = (i: number) => {
    const { top, length } = range();
    if (length > innerHeight) glide(top + ((i + 0.5) / processSteps.length) * length);
  };
  return (
    <div className="process">
      <PageTitle title={processHeading}><p>Scroll to watch a website come together, one stage at a time.</p></PageTitle>
      <div ref={track} className="journey" data-under="light">
        <div className="journey__pin wrap">
          <div className="journey__model"><SiteLayers view={views[step]} /></div>
          <ol>
            {processSteps.map((s, i) => (
              <li key={s.title} data-on={step === i} aria-current={step === i ? 'step' : undefined}>
                <h2><button type="button" onClick={() => open(i)}>{String(i + 1).padStart(2, '0')} — {s.title}</button></h2>
                <div><p>{s.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
