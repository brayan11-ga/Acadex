import { HeroLandscape } from './HeroLandscape';
import { HeroPlatform } from './HeroPlatform';
import { HeroStation } from './HeroStation';
import '../../../styles/landing-hero-scene.css';

export const HeroScene = () => (
  <div className="landing-hero__scene" data-hero-scene aria-hidden="true">
    <HeroLandscape />
    <div className="landing-hero__world" data-hero-depth="island">
      <div className="landing-hero__beam" data-hero-beam />
      <HeroPlatform />
      <HeroStation />
      <div className="landing-hero__beacon landing-hero__beacon--left"><span /></div>
      <div className="landing-hero__beacon landing-hero__beacon--right"><span /></div>
    </div>
  </div>
);
