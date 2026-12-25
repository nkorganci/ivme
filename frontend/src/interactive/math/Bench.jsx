import { useCallback, useEffect, useRef, useState } from 'react';
import { glide } from './kit.jsx';

/** Sahne durumu: elle değişim (set) ve canlandırılmış geçiş (go). */
export function useScene(topic, sceneId, setup) {
  const def = topic.scenes[sceneId];
  const start = useCallback(() => ({ ...def.initial, ...setup }), [def, setup]);
  const [s, setS] = useState(start);
  const now = useRef(s);
  now.current = s;
  const stopGlide = useRef(null);
  const go = useCallback((target, ms) => {
    stopGlide.current?.();
    stopGlide.current = glide(now.current, target, def.smooth, setS, ms);
  }, [def]);
  const set = useCallback((patch) => {
    stopGlide.current?.();
    setS((current) => ({ ...current, ...(typeof patch === 'function' ? patch(current) : patch) }));
  }, []);
  useEffect(() => () => stopGlide.current?.(), []);
  return { s, set, go, start };
}

/** Deney masası: seçili sahne, başlığı ve baştan kurma düğmesi. veil: tahmin yapılmadan sahneyi örten perde. */
export default function Bench({ topic, views, sceneId, scene, veil, tag }) {
  const View = views[sceneId];
  return <section className={`mx-bench${veil ? ' veiled' : ''}`} aria-label={topic.scenes[sceneId].title}>
    <header><h3>{topic.scenes[sceneId].title}</h3>{tag && <span className="mx-tag">{tag}</span>}
      <button type="button" className="mx-reset" aria-label="Baştan kur" onClick={() => scene.go(scene.start())}>↺ <span>Baştan kur</span></button></header>
    <div className="mx-scene" inert={veil ? true : undefined}><View s={scene.s} set={scene.set} go={scene.go} /></div>
    {veil && <p className="mx-veil">{veil}</p>}
  </section>;
}

/** Bağımsız masa: kendi durumunu taşır (serbest deney, soruyu laboratuvarda kurma). */
export function FreeBench({ topic, views, sceneId, state, tag }) {
  const scene = useScene(topic, sceneId, state);
  return <Bench topic={topic} views={views} sceneId={sceneId} scene={scene} tag={tag} />;
}
