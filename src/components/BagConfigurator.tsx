'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BASE,
  OPTS,
  SUBS,
  ITEMS,
  STYLES,
  FONTS,
  MARKS,
  TUBE,
  byId,
  keyOf,
  dosKey,
  srcOf,
  applyToggle,
  total as totalOf,
  matchCombo,
  lettersOf,
  styleOf,
  fontOf,
  paletteFor,
  colorEntry,
  DEFAULT_INITIALS,
  fmt,
  type Initials,
} from '@/lib/catalog';
import { paintInitials } from '@/lib/render-engine';
import { useCart } from '@/context/CartContext';
import type { Combo } from '@/lib/catalog';

// A single configurator lives on the page; the combos section below calls
// this to load a combo's options into it and jump the visitor there.
export const configuratorActions: { applyCombo: (c: Combo) => void } = {
  applyCombo: () => {},
};

const CHECK = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path d="M3 8.5l3.2 3L13 4.5" />
  </svg>
);

function useImageCache() {
  const cache = useRef<Map<string, HTMLImageElement>>(new Map());
  return (key: string) => {
    let img = cache.current.get(key);
    if (!img) {
      img = new Image();
      img.decoding = 'async';
      img.src = srcOf(key);
      cache.current.set(key, img);
    }
    return img;
  };
}

export default function BagConfigurator() {
  const { addLine, showToast } = useCart();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [ini, setIni] = useState<Initials>(DEFAULT_INITIALS);
  const [tube, setTube] = useState(false);
  const [tab, setTab] = useState<'opts' | 'ini' | 'liv'>('opts');
  const [view, setView] = useState<'face' | 'dos'>('face');
  const [carry, setCarry] = useState<'tapis' | 'serviette'>('tapis');
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 55 });
  const [pulse, setPulse] = useState(false);
  const [iniDraft, setIniDraft] = useState('');

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const imgARef = useRef<HTMLImageElement>(null);
  const imgBRef = useRef<HTMLImageElement>(null);
  const embRef = useRef<HTMLCanvasElement>(null);
  const pochRef = useRef<HTMLImageElement>(null);
  const shownKey = useRef('00000');
  const frontIsA = useRef(true);
  const embTok = useRef(0);
  const getImg = useImageCache();

  const back = sel.has('raquette') || sel.has('ordi');
  const effectiveView = back ? view : 'face';
  const dos = effectiveView === 'dos';
  const dk = dosKey(sel);
  const targetKey = dos ? dk : keyOf(sel, carry);

  // Cross-fade to the newly selected photograph (two stacked <img> elements,
  // the hidden one gets the new src preloaded, then swaps to visible).
  useEffect(() => {
    if (targetKey === shownKey.current) return;
    shownKey.current = targetKey;
    const img = getImg(targetKey);
    const front = frontIsA.current ? imgARef.current : imgBRef.current;
    const backEl = frontIsA.current ? imgBRef.current : imgARef.current;
    if (!front || !backEl) return;
    const go = () => {
      if (shownKey.current !== targetKey) return;
      backEl.src = img.src;
      backEl.alt = 'Votre cabas tel que composé';
      backEl.classList.remove('hide');
      front.classList.add('hide');
      front.alt = '';
      frontIsA.current = !frontIsA.current;
    };
    if (img.complete && img.naturalWidth) go();
    else {
      img.onload = go;
      img.onerror = go;
    }
  }, [targetKey, getImg]);

  // Preload neighbouring combinations so every click feels instant.
  useEffect(() => {
    const ids = ['sangles', 'telephone', 'poche', 'raquette', 'airpods', 'lunettes'];
    const run = () => {
      for (const id of ids) {
        const s = new Set(sel);
        s.has(id) ? s.delete(id) : s.add(id);
        getImg(keyOf(s, carry));
      }
      if (sel.has('sangles')) getImg(keyOf(sel, carry === 'tapis' ? 'serviette' : 'tapis'));
      if (back) getImg(dk);
    };
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void };
    if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 800 });
    else setTimeout(run, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, carry, back, dk]);

  // Paint the initials overlay whenever the composition changes.
  useEffect(() => {
    const cv = embRef.current;
    if (!cv) return;
    const tok = ++embTok.current;
    paintInitials(cv, ini, sel, carry, () => tok === embTok.current);
  }, [ini, sel, carry]);

  useEffect(() => {
    const pe = pochRef.current;
    if (!pe) return;
    const pf = dos ? '0' : keyOf(sel, carry)[0];
    pe.src = `/img/pochette-${pf}.png`;
  }, [dos, sel, carry]);

  useEffect(() => {
    if (!pulse) return;
    const t = setTimeout(() => setPulse(false), 1300);
    return () => clearTimeout(t);
  }, [pulse]);

  useEffect(() => {
    configuratorActions.applyCombo = (combo) => {
      setSel(new Set(combo.opts));
      setCarry(combo.carry ?? 'tapis');
      setIni({ ...DEFAULT_INITIALS });
      setIniDraft('');
      setTab('opts');
      document.getElementById('composer')?.scrollIntoView();
    };
    return () => {
      configuratorActions.applyCombo = () => {};
    };
  }, []);

  function toggleOpt(id: string) {
    const had = sel.has(id);
    const next = new Set(sel);
    applyToggle(next, id, showToast);
    if (id === 'tapis') setCarry('tapis');
    if (id === 'serviette') setCarry('serviette');
    setSel(next);
    if (!had && (id === 'ordi' || id === 'raquette')) {
      setView('face');
      setPulse(true);
    }
  }

  function toggleSub(id: string) {
    const had = sel.has(id);
    const next = new Set(sel);
    applyToggle(next, id);
    setSel(next);
    if (!had && byId[id].perso && !ini.text) showToast('Tapez vos initiales dans l’onglet Initiales : le tapis sera marqué à votre nom.');
  }

  function pickCarry(c: 'tapis' | 'serviette') {
    if (carry === c) return;
    const next = new Set(sel);
    if (sel.has(carry)) {
      next.delete(carry);
      next.add(c);
    }
    setCarry(c);
    setSel(next);
  }

  function zoomAt(px: number, py: number) {
    setZoomOrigin({ x: px, y: py });
    setZoomed((z) => !z);
  }

  function reset() {
    setSel(new Set());
    setIni({ ...DEFAULT_INITIALS });
    setTube(false);
    setCarry('tapis');
    setView('face');
    setIniDraft('');
    if (zoomed) setZoomed(false);
  }

  const price = totalOf(sel, ini, tube);
  const optCount = OPTS.filter((o) => sel.has(o.id)).length;
  const combo = matchCombo(sel);

  function iniText() {
    const ce = colorEntry(ini);
    let s = `Initiales ${lettersOf(ini.text, 'classique', true)} · ${styleOf(ini.style).name} · ${fontOf(ini.font).name} · ${ce[1]}`;
    if (ini.style === 'cuir') s += ' · ' + MARKS.find((m) => m[0] === ini.mark)![1];
    return s;
  }

  function addToCart() {
    const items = ITEMS.filter((o) => sel.has(o.id)).map((o) => (o.perso && ini.text ? o.name + ' marqué à vos initiales' : o.name));
    if (sel.has('sangles') && !sel.has(carry)) items.push('Sangles prévues pour ' + (carry === 'tapis' ? 'un tapis' : 'une serviette'));
    if (ini.text) items.push(iniText());
    if (tube) items.push(TUBE.name);
    const key = 'cfg-' + [...sel].sort().join('+') + '|' + (sel.has('sangles') ? carry : '') + '|' + [ini.text, ini.style, ini.font, ini.color, ini.mark].join('-') + '|' + tube;
    addLine({
      key,
      name: combo && combo.opts.length ? 'Combo ' + combo.name : items.length ? 'Cabas composé' : BASE.name,
      detail: items.join(' · ') || 'Le cabas seul',
      price,
      img: combo ? combo.img : srcOf(keyOf(sel, carry)),
      raw: { kind: 'custom', selected: [...sel], carry, tube, initials: ini },
    });
  }

  const summaryLines = useMemo(() => {
    const L: [string, number][] = [[BASE.name, BASE.price]];
    for (const o of ITEMS) if (sel.has(o.id)) L.push([o.perso && ini.text ? o.name + ' marqué à vos initiales' : o.name, o.price]);
    if (ini.text) L.push([iniText(), styleOf(ini.style).price]);
    if (tube) L.push([TUBE.name, TUBE.price]);
    return L;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, ini, tube]);

  const capText = dos
    ? 'Vue de dos · ' + [sel.has('ordi') && 'poche ordinateur', sel.has('raquette') && 'housse raquette'].filter(Boolean).join(' · ')
    : (optCount ? `${optCount} option${optCount > 1 ? 's' : ''}` : 'Le cabas nu') + (ini.text ? ' · ' + styleOf(ini.style).name.toLowerCase() + ' ' + lettersOf(ini.text, 'classique', true) : '') + (sel.has('pochette') ? ' · pochette' : '');

  function onIniButton(patch: Partial<Initials>) {
    setIni((prev) => {
      const next = { ...prev, ...patch };
      if (patch.style) next.color = patch.style === 'cuir' ? 'cognac' : 'caramel';
      if (!prev.text) {
        next.text = 'SE';
        setIniDraft('SE');
        showToast('Exemple « S.E. » : tapez vos propres lettres.');
      }
      return next;
    });
  }

  const palette = paletteFor(ini.style);

  return (
    <section className="cfg" id="composer">
      <div className="wrap grid">
        <div className="viewer">
          <div className="stage" id="stage" ref={stageRef}>
            <div
              className="canvas"
              id="canvas"
              ref={canvasRef}
              style={zoomed ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`, transform: 'scale(2.1)' } : undefined}
              onClick={(e) => {
                if (window.innerWidth <= 900) return;
                const target = e.target as HTMLElement;
                if (target.closest('.zoom,.dosv')) return;
                const r = stageRef.current!.getBoundingClientRect();
                zoomAt(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
              }}
            >
              <img ref={imgARef} id="imA" src="/img/v/00000.jpg" alt="Votre cabas tel que composé" />
              <img ref={imgBRef} id="imB" className="hide" src="/img/v/00000.jpg" alt="" />
              <img
                ref={pochRef}
                id="poch"
                className={'poch' + (sel.has('pochette') ? '' : ' off')}
                src="/img/pochette-0.png"
                alt=""
                style={{ left: '4.188%', top: '58.312%', width: '28%' }}
              />
              <canvas ref={embRef} id="embc" className={'emb' + (dos ? ' off' : '')} width={1600} height={1600} aria-hidden="true" />
            </div>
            <p className="cap" id="cap">
              {capText}
            </p>
            <button className="zoom" id="zoomBtn" type="button" onClick={() => zoomAt(50, 55)}>
              {zoomed ? 'Vue d’ensemble' : 'Zoomer'}
            </button>
            <button
              className={'dosv' + (pulse ? ' pulse' : '')}
              id="dosv"
              type="button"
              hidden={!back}
              aria-label={dos ? 'Revenir à la vue de face' : 'Voir le dos du sac'}
              onClick={(e) => {
                e.stopPropagation();
                setView(dos ? 'face' : 'dos');
                if (zoomed) zoomAt(50, 50);
              }}
            >
              <img id="dosImg" src={back ? srcOf(dos ? keyOf(sel, carry) : dk) : '/img/dos-or.jpg'} alt="" />
              <span id="dosLbl">{dos ? 'Vue de face' : 'Vue de dos'}</span>
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="ptop">
            <h2>Composez votre sac</h2>
            <strong className="price" id="total">
              {fmt(price)}
            </strong>
          </div>
          <p className="lede">Chaque choix s&rsquo;affiche aussitôt sur la photo. Ce qui se porte au dos apparaît dans la vignette « Vue de dos ».</p>

          <div className="tabs" role="tablist" aria-label="Étapes">
            <button type="button" role="tab" id="t-opts" aria-controls="p-opts" aria-selected={tab === 'opts'} tabIndex={tab === 'opts' ? 0 : -1} onClick={() => setTab('opts')}>
              Options <small id="optCount">{optCount || ''}</small>
            </button>
            <button type="button" role="tab" id="t-ini" aria-controls="p-ini" aria-selected={tab === 'ini'} tabIndex={tab === 'ini' ? 0 : -1} onClick={() => setTab('ini')}>
              Initiales <small id="iniBadge">{ini.text ? lettersOf(ini.text, 'classique', true) : ''}</small>
            </button>
            <button type="button" role="tab" id="t-liv" aria-controls="p-liv" aria-selected={tab === 'liv'} tabIndex={tab === 'liv' ? 0 : -1} onClick={() => setTab('liv')}>
              Présentation
            </button>
          </div>

          {tab === 'opts' && (
            <div className="pane" id="p-opts" role="tabpanel" aria-labelledby="t-opts">
              <div id="opts">
                {(() => {
                  let g = '';
                  return OPTS.map((o) => {
                    const header = o.group !== g ? ((g = o.group!), <p className="grp" key={'grp-' + o.id}>{o.group}</p>) : null;
                    const on = sel.has(o.id);
                    return (
                      <div key={o.id}>
                        {header}
                        <button type="button" className="opt" aria-pressed={on} onClick={() => toggleOpt(o.id)}>
                          <img src={o.img} alt="" />
                          <span>
                            <b>{o.name}</b>
                            <small>{o.desc}</small>
                          </span>
                          <span className="r">
                            <span className="price">+{fmt(o.price)}</span>
                            <span className="tick">{CHECK}</span>
                          </span>
                        </button>
                        {on && o.id === 'sangles' && (
                          <div className="sub">
                            <p className="sl">Sur la photo, les sangles tiennent</p>
                            <div className="seg2" role="group" aria-label="Ce que tiennent les sangles">
                              <button type="button" aria-pressed={carry === 'tapis'} onClick={() => pickCarry('tapis')}>
                                Un tapis
                              </button>
                              <button type="button" aria-pressed={carry === 'serviette'} onClick={() => pickCarry('serviette')}>
                                Une serviette
                              </button>
                            </div>
                            <SubRow x={SUBS.find((s) => s.id === carry)!} checked={sel.has(carry)} iniText={ini.text} onToggle={() => toggleSub(carry)} />
                          </div>
                        )}
                        {on && o.id === 'poche' && (
                          <div className="sub">
                            <p className="sl">Sur la photo, la poche tient une gourde</p>
                            <SubRow x={byId.gourde} checked={sel.has('gourde')} iniText={ini.text} onToggle={() => toggleSub('gourde')} />
                          </div>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {tab === 'ini' && (
            <div className="pane" id="p-ini" role="tabpanel" aria-labelledby="t-ini">
              <p className="fl">
                <label htmlFor="iniText">Vos initiales, 1 à 3 lettres</label>
              </p>
              <input
                id="iniText"
                type="text"
                autoComplete="off"
                maxLength={3}
                placeholder="S B"
                value={iniDraft}
                onChange={(e) => {
                  const v = e.target.value.toUpperCase().replace(/[^A-ZÀ-ÖØ-Þ]/g, '').slice(0, 3);
                  setIniDraft(v);
                  setIni((p) => ({ ...p, text: v }));
                }}
              />
              <p className="fl">
                Finition <span>{styleOf(ini.style).name}</span>
              </p>
              <div className="seg" id="segStyle" role="group" aria-label="Finition">
                {STYLES.map((s) => (
                  <button key={s.id} type="button" aria-pressed={s.id === ini.style} onClick={() => onIniButton({ style: s.id })}>
                    {s.name}
                    <br />
                    <span className="price">+{fmt(s.price)}</span>
                  </button>
                ))}
              </div>
              <p className="fl">
                Lettrage <span>{fontOf(ini.font).name}</span>
              </p>
              <div className="seg" id="segFont" role="group" aria-label="Lettrage">
                {FONTS.map((f) => (
                  <button key={f.id} type="button" aria-pressed={f.id === ini.font} onClick={() => onIniButton({ font: f.id })}>
                    <span className="f" style={{ fontFamily: f.ff, fontWeight: f.fw }}>
                      Ab
                    </span>
                    {f.name}
                  </button>
                ))}
              </div>
              <p className="fl">
                <span>{ini.style === 'cuir' ? 'Couleur du cuir' : 'Couleur du fil'}</span> <span>{colorEntry(ini)[1]}</span>
              </p>
              <div className="sw" id="swCol" role="group" aria-label="Couleur">
                {palette.map((c) => (
                  <button key={c[0]} type="button" aria-pressed={c[0] === ini.color} aria-label={c[1]} title={c[1]} style={{ background: c[2] }} onClick={() => onIniButton({ color: c[0] })} />
                ))}
              </div>
              {ini.style === 'cuir' && (
                <div id="markBox">
                  <p className="fl">
                    Marquage <span>{MARKS.find((m) => m[0] === ini.mark)![1]}</span>
                  </p>
                  <div className="seg" id="segMark" role="group" aria-label="Marquage">
                    {MARKS.map((m) => (
                      <button key={m[0]} type="button" aria-pressed={m[0] === ini.mark} onClick={() => onIniButton({ mark: m[0] })}>
                        {m[1]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="note" id="iniNote">
                {ini.text
                  ? 'Le rendu sur la photo suit chacun de vos choix. Si vous prenez le tapis chez nous, il est marqué des mêmes initiales.'
                  : 'Laissez vide pour un sac sans initiales.'}
              </p>
            </div>
          )}

          {tab === 'liv' && (
            <div className="pane" id="p-liv" role="tabpanel" aria-labelledby="t-liv">
              <div id="tubeBox">
                <button type="button" className="opt" aria-pressed={tube} onClick={() => setTube((v) => !v)}>
                  <img src={TUBE.img} alt="" />
                  <span>
                    <b>{TUBE.name}</b>
                    <small>{TUBE.desc}</small>
                  </span>
                  <span className="r">
                    <span className="price">+{fmt(TUBE.price)}</span>
                    <span className="tick">{CHECK}</span>
                  </span>
                </button>
              </div>
              <p className="note">Vide, le cabas se roule sur lui-même et voyage dans son tube.</p>
            </div>
          )}

          <div className="sum" aria-live="polite">
            <details>
              <summary>Détail de votre composition</summary>
              <ul id="lines">
                {summaryLines.map(([a, b], i) => (
                  <li key={i}>
                    <span>{a}</span>
                    <span className="price">{fmt(b)}</span>
                  </li>
                ))}
              </ul>
            </details>
            <div className="row">
              <button className="btn" id="addCfg" type="button" onClick={addToCart}>
                Ajouter au panier
              </button>
              <button className="btn ghost" id="reset" type="button" onClick={reset}>
                Revenir au cabas nu
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SubRow({ x, checked, iniText, onToggle }: { x: (typeof SUBS)[number]; checked: boolean; iniText: string; onToggle: () => void }) {
  return (
    <button type="button" className="buy" aria-pressed={checked} onClick={onToggle}>
      <span className="tick">{CHECK}</span>
      <span>
        Je prends {x.short} chez vous
        {x.perso ? ', ' + x.perso : ''}
        {x.perso && checked && !iniText ? <em> · saisissez vos initiales dans l’onglet Initiales</em> : null}
      </span>
      <span className="price">+{fmt(x.price)}</span>
    </button>
  );
}
