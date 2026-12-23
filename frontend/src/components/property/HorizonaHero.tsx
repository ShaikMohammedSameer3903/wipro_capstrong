import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Pause, Play, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  HERO_SCENES,
  startHeroScene,
  type HeroSceneController,
} from '../../lib/heroScene';
import { HeroSearchBar } from './HeroSearchBar';

const SIDE_WORDS = ['Verified', 'Vijayawada', 'Transparent', 'Direct'];

export function HorizonaHero() {
  const sceneRef = useRef<HTMLElement>(null);
  const controllerRef = useRef<HeroSceneController | null>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!sceneRef.current) return;
    const controller = startHeroScene(sceneRef.current, setPlaying);
    controllerRef.current = controller;
    return () => {
      controller.cleanup();
      controllerRef.current = null;
    };
  }, []);

  return (
    <section
      ref={sceneRef}
      className="eh-scene"
      aria-label="EstateHub Vijayawada Property Search"
    >
      <div className="eh-poster" aria-hidden="true" />
      <img
        id="ehFilmA"
        src={HERO_SCENES[0].src}
        alt={HERO_SCENES[0].alt}
        className="eh-media-layer on"
      />
      <img
        id="ehFilmB"
        src={HERO_SCENES[1].src}
        alt=""
        className="eh-media-layer"
        aria-hidden="true"
      />

      <div className="eh-inner">
        <div className="eh-copy">
          <span className="eh-kicker inline-flex items-center gap-1.5 rounded-full border border-[#1667c8]/20 bg-white/85 px-3 py-1 text-xs font-semibold text-[#0e1a2b] backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1667c8]" />
            Verified Measurements &amp; Ownership Transparency
          </span>

          <h1 className="eh-h1 mt-4">
            <span className="eh-ln">
              <span>Find Verified Homes</span>
            </span>{' '}
            <span className="eh-ln">
              <span>&amp; Land Across</span>
            </span>{' '}
            <span className="eh-ln">
              <span>
                <em>Vijayawada</em>
              </span>
            </span>
          </h1>

          <p className="eh-lede">
            Search apartments, independent houses, villas, and CRDA-approved plots with
            transparent area measurements, document verification status, and direct site
            visit scheduling.
          </p>

          <div className="eh-ctas">
            <Link to="/search?city=Vijayawada" className="eh-pill">
              <span>Explore Listings</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              className="eh-play"
              aria-label={playing ? 'Pause backdrop tour' : 'Play backdrop tour'}
              onClick={() => controllerRef.current?.togglePlay()}
            >
              <span className="eh-disc">
                {playing ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-0.5" />
                )}
              </span>
              <span className="eh-play-label">
                {playing ? 'Architectural Tour' : 'Resume Tour'}
              </span>
            </button>
          </div>

          <div className="eh-search-shell">
            <HeroSearchBar />
          </div>
        </div>

        <div className="eh-foot">
          <div className="eh-chapters" role="group" aria-label="Property showcase scenes">
            {HERO_SCENES.map((scene, index) => (
              <button
                key={scene.code}
                type="button"
                className={index === 0 ? 'on' : undefined}
                aria-label={`Show scene ${scene.code}: ${scene.label}`}
                onClick={() => controllerRef.current?.goToScene(index)}
              >
                {scene.code}
                <b />
              </button>
            ))}
          </div>

          <div className="eh-next">
            <small>
              Popular budget
              <span className="sep" />
              <b>₹30L – ₹1.5 Cr</b>
            </small>
            <Link
              to="/search?city=Vijayawada&category=APARTMENT&transactionType=BUY&bedrooms=2&maxPrice=6000000"
              className="eh-circle"
              aria-label="Search 2BHK apartments in Vijayawada"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="eh-aside" aria-hidden="true">
        <i />
        <ul>
          {SIDE_WORDS.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
