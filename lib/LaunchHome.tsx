"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import SiteMetrics from "@/lib/SiteMetrics";
import WebsiteExperience from "@/lib/WebsiteExperience";
import AfterHoursHome from "@/lib/AfterHoursHome";
import { OPEN_PRIVACY_EVENT } from "@/lib/experience-client";
import { READING_ROOM_LAYOUT } from "@/lib/experience-layout.mjs";
import { signupRelay } from "@/lib/campaign-placement.mjs";
import { READER_BILLING_URL, READER_HELP_URL, READER_LOGIN_URL, READER_SIGNUP_URL } from "@/lib/launch-marketing";
import { mountReadingRoom, stories } from "@/lib/reading-room.mjs";
import "@/app/reading-room.css";

function SampleCover({story}: {story: "garden" | "letter" | "stars"}) {
  const path = `/images/reading-room/${story}`;
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={`${path}-320.avif 320w, ${path}-512.avif 512w, ${path}-724.avif 724w`}
        sizes="(max-width: 600px) calc(37vw - 12px), (max-width: 780px) 30vw, (max-width: 1440px) 29vw, 412px"
      />
      <img src={`${path}.webp`} width="724" height="724" alt="" loading="lazy" decoding="async" />
    </picture>
  );
}

export default function LaunchHome({
  billing = false,
  showCookieNotice = false,
  privacySignal = false,
  preview = false,
  historical = false,
  campaignEnabled = false,
  placement = null,
}: {
  billing?: boolean;
  showCookieNotice?: boolean;
  privacySignal?: boolean;
  preview?: boolean;
  historical?: boolean;
  campaignEnabled?: boolean;
  placement?: string | null;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current) return mountReadingRoom(root.current, preview);
  }, [preview, historical]);
  if (historical) return <AfterHoursHome preview />;
  if (!preview) {
    for (const face of ["cormorant-medium", "cormorant-medium-italic", "dm-sans"]) {
      preload(`/images/reading-room/fonts/${face}.woff`, {as: "font", type: "font/woff", crossOrigin: "anonymous"});
    }
  }
  const link = (href: string) => (preview ? undefined : href);
  return (
    <>
      <div
        ref={root}
        className="reading-room-page"
        data-experience-layout={READING_ROOM_LAYOUT}
        inert={preview}
      >
        <svg width="0" height="0" className="symbol-set" aria-hidden="true">
          <defs>
            <symbol id="i-book" viewBox="0 0 24 24">
              <path d="M12 6.4C9.4 4.5 5.8 4.1 2.5 5v14.1c3.7-.9 7-.3 9.5 1.3m0-14c2.6-1.9 6.2-2.3 9.5-1.4v14.1c-3.7-.9-7-.3-9.5 1.3v-14Z" />
            </symbol>
            <symbol id="i-mark" viewBox="0 0 37 37">
              <path d="M27.1 3.8c-9.5 0-18.8 6.9-18.8 14.5 0 6.2 9.5 6.6 9.5 10.7 0 2.4-3.6 4-8.7 3.6M27.1 3.8c-2 6.6-8.3 12.5-13.1 14.6-6.6 2.8-8.1 7.7-4.9 14.2 11.2 0 20.5-7.5 20.5-14.3 0-4.4-4.1-5.8-8.5-7.2" />
            </symbol>
            <symbol id="i-sliders" viewBox="0 0 24 24">
              <path d="M3 7h7m4 0h7M3 17h3m4 0h11" />
              <circle cx="12" cy="7" r="2" />
              <circle cx="8" cy="17" r="2" />
            </symbol>
            <symbol id="i-pair" viewBox="0 0 24 24">
              <path d="m9 8 7-6v20l-7-6m-5 3L16 7M4 5l12 12" />
            </symbol>
            <symbol id="i-wave" viewBox="0 0 24 24">
              <path d="M2 10v4m4-7v10m4-14v18m4-14v10m4-12v14m4-9v4" />
            </symbol>
            <symbol id="i-close" viewBox="0 0 24 24">
              <path d="m5 5 14 14M19 5 5 19" />
            </symbol>
            <symbol id="i-menu" viewBox="0 0 24 24">
              <path d="M3 7h18M3 12h18M3 17h18" />
            </symbol>
            <symbol id="i-quill" viewBox="0 0 24 24">
              <path d="M4 20c4-1.5 5-2.8 8-6m-5 3C7 9 13 4 21 3c-1.2 5.9-3.8 11-9.2 13l-4.8 1ZM13.5 10l-4.6 5.3" />
            </symbol>
          </defs>
        </svg>
        <a href={link("#main")} className="skip">
          Skip to content
        </a>
        <header className="room-site-header" id="top">
          <div className="shell topbar">
            <a className="room-brand" href={link("#top")} aria-label="SatinLore home">
              <svg className="room-brand-mark" aria-hidden="true">
                <use href="#i-mark" />
              </svg>
              <span>SatinLore</span>
            </a>
            <nav id="site-nav" aria-label="Main navigation">
              <a href={link("#reading-room")}>Reading room</a>
              <a href={link("#how-it-works")}>How it works</a>
            </nav>
            <div className="account-links">
              <a className="login" href={link(READER_LOGIN_URL)}>
                Sign in
              </a>
              <a className="small-cta" data-metric-cta="header" href={link(campaignEnabled ? signupRelay(placement) : READER_SIGNUP_URL)}>
                Sign up
              </a>
              <button
                className="menu-toggle icon-btn"
                type="button"
                aria-label="Open navigation"
                aria-controls="site-nav"
                aria-expanded="false"
              >
                <svg aria-hidden="true">
                  <use href="#i-menu" />
                </svg>
              </button>
            </div>
          </div>
        </header>
        <main id="main">
          <section className="room-hero" aria-labelledby="hero-title" data-experience-section="hero">
            <div className="hero-art">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/images/reading-room/hero-960.avif 960w, /images/reading-room/hero-1536.avif 1536w"
                  sizes="(max-width: 600px) 100vw, (max-width: 780px) 94vw, (max-width: 980px) 86vw, (min-width: 1650px) 74vw, 80vw"
                />
                <img src="/images/reading-room/hero.webp" alt="" width="1536" height="1024" fetchPriority="high" />
              </picture>
            </div>
            <div className="shell hero-inner">
              <div className="room-hero-copy">
                <p className="room-eyebrow hero-kicker">
                  <span className="kicker-line" aria-hidden="true"></span>Immersive erotica{" "}
                  <span className="kicker-dot" aria-hidden="true">
                    /
                  </span>{" "}
                  18+
                </p>
                <h1 id="hero-title">
                  Read the story.
                  <br />
                  <em>Feel every turn.</em>
                </h1>
                <p className="deck">
                  Create a free account, add your story and connect your toy. SatinLore automatically
                  matches the rhythm to each scene, from slow waves to quick pulses.
                </p>
                <div className="hero-actions">
                  <a className="room-button primary" data-metric-cta="hero" href={link(campaignEnabled ? signupRelay(placement) : READER_SIGNUP_URL)}>
                    <svg aria-hidden="true">
                      <use href="#i-book" />
                    </svg>
                    Start reading for free
                  </a>
                  <a className="room-button secondary" href={link("#reading-room")}>
                    Explore samples
                  </a>
                </div>
                <p className="control-note">
                  <svg aria-hidden="true">
                    <use href="#i-sliders" />
                  </svg>
                  Set your limit. Pause or stop anytime.
                </p>
              </div>
              <button
                className="hero-feature"
                type="button"
                data-sample="garden"
                popoverTarget="sample-opening-garden"
                aria-label="Read the featured sample, The Midnight Garden"
              >
                <span className="feature-rule" aria-hidden="true"></span>
                <span>
                  <span className="mini-label">Featured sample</span>
                  <span className="feature-name">The Midnight Garden</span>
                </span>
                <svg aria-hidden="true">
                  <use href="#i-book" />
                </svg>
              </button>
            </div>
          </section>

          {!preview && <WebsiteExperience readerLaunch placement={campaignEnabled ? placement : null} showCookieNotice={showCookieNotice} privacySignal={privacySignal} />}

          <section
            className="reading-room"
            id="reading-room"
            aria-labelledby="room-title"
            data-experience-section="reading"
          >
            <div className="shell">
              <div className="room-head">
                <div>
                  <p className="room-eyebrow section-label">
                    <svg aria-hidden="true">
                      <use href="#i-book" />
                    </svg>
                    The reading room
                  </p>
                  <h2 id="room-title">Step into a story.</h2>
                </div>
                <p className="room-intro">
                  Pick a story and try its pattern. You can explore these samples without an account or a toy.
                </p>
              </div>
              <div className="story-grid">
                <button
                  className="story-card garden"
                  data-sample="garden"
                  popoverTarget="sample-opening-garden"
                  type="button"
                >
                  <span className="cover">
                    <SampleCover story="garden" />
                  </span>
                  <span className="card-foot">
                    <span className="card-genre">
                      <i></i>Gothic romance
                    </span>
                    <span className="card-title">The Midnight Garden</span>
                    <span className="card-action">
                      <span>
                        <svg aria-hidden="true">
                          <use href="#i-book" />
                        </svg>
                        Read sample
                      </span>
                      <svg
                        className="card-pattern"
                        aria-hidden="true"
                        viewBox="0 0 400 80"
                        preserveAspectRatio="none"
                      >
                        <polyline className="pattern-vibration" />
                        <polyline className="pattern-movement" />
                      </svg>
                    </span>
                  </span>
                </button>
                <button
                  className="story-card letter"
                  data-sample="letter"
                  popoverTarget="sample-opening-letter"
                  type="button"
                >
                  <span className="cover">
                    <SampleCover story="letter" />
                  </span>
                  <span className="card-foot">
                    <span className="card-genre">
                      <i></i>Love letters
                    </span>
                    <span className="card-title">Yours, in Ink</span>
                    <span className="card-action">
                      <span>
                        <svg aria-hidden="true">
                          <use href="#i-book" />
                        </svg>
                        Read sample
                      </span>
                      <svg
                        className="card-pattern"
                        aria-hidden="true"
                        viewBox="0 0 400 80"
                        preserveAspectRatio="none"
                      >
                        <polyline className="pattern-vibration" />
                        <polyline className="pattern-movement" />
                      </svg>
                    </span>
                  </span>
                </button>
                <button
                  className="story-card stars"
                  data-sample="stars"
                  popoverTarget="sample-opening-stars"
                  type="button"
                >
                  <span className="cover">
                    <SampleCover story="stars" />
                  </span>
                  <span className="card-foot">
                    <span className="card-genre">
                      <i></i>Romantic fantasy
                    </span>
                    <span className="card-title">Under Glass Stars</span>
                    <span className="card-action">
                      <span>
                        <svg aria-hidden="true">
                          <use href="#i-book" />
                        </svg>
                        Read sample
                      </span>
                      <svg
                        className="card-pattern"
                        aria-hidden="true"
                        viewBox="0 0 400 80"
                        preserveAspectRatio="none"
                      >
                        <polyline className="pattern-vibration" />
                        <polyline className="pattern-movement" />
                      </svg>
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </section>

          <section
            className="how section-space"
            id="how-it-works"
            aria-labelledby="how-title"
            data-experience-section="steps"
          >
            <div className="shell">
              <p className="room-eyebrow section-label">
                <span className="kicker-line" aria-hidden="true"></span>How it works
              </p>
              <h2 id="how-title">From page to pulse.</h2>
              <ol className="steps">
                <li>
                  <svg className="step-icon" aria-hidden="true">
                    <use href="#i-quill" />
                  </svg>
                  <h3>Add your story</h3>
                  <p>Paste your story, choose a file or add a public AO3 link.</p>
                </li>
                <li>
                  <svg className="step-icon" aria-hidden="true">
                    <use href="#i-pair" />
                  </svg>
                  <h3>Connect your toy</h3>
                  <p>Pick a strength that feels right. You can turn it up or down as you read.</p>
                </li>
                <li>
                  <svg className="step-icon" aria-hidden="true">
                    <use href="#i-wave" />
                  </svg>
                  <h3>Read at your pace</h3>
                  <p>
                    SatinLore follows your reading pace. A soft pulse can grow stronger as the tension builds.
                  </p>
                </li>
              </ol>
            </div>
          </section>

          <section
            className="start-reading"
            id="start-reading"
            aria-labelledby="start-title"
            data-experience-section="start-reading"
          >
            <div className="shell start-inner">
              <div>
                <span id="waitlist" aria-hidden="true" />
                <span id="early-access" aria-hidden="true" />
                <h2 id="start-title">
                  Bring a story <em>you love.</em>
                </h2>
                <p>Connect your toy whenever you’re ready.</p>
              </div>
              <a className="room-button primary" data-metric-cta="controls" href={link(campaignEnabled ? signupRelay(placement) : READER_SIGNUP_URL)}>
                <svg aria-hidden="true">
                  <use href="#i-book" />
                </svg>
                Start reading for free
              </a>
            </div>
          </section>
        </main>
        <footer data-experience-section="footer">
          <div className="shell footer-inner">
            <a className="room-brand" href={link("#top")} aria-label="SatinLore home">
              <svg className="room-brand-mark" aria-hidden="true">
                <use href="#i-mark" />
              </svg>
              <span>SatinLore</span>
            </a>
            <p>For adults 18+</p>
            <div>
              <a href={link(READER_HELP_URL)}>Reader help</a>
              <a href={link("/terms")}>Terms</a>
              <a href={link("/privacy")}>Privacy</a>
              <a href={link("/refunds")}>Cancellations and refunds</a>
              <a href={link("/contact")}>Contact</a>
              <a
                className="privacy-choices"
                href={link("/privacy#measurement-choices")}
                data-experience-mask
                onClick={event => {
                  event.preventDefault();
                  window.dispatchEvent(new Event(OPEN_PRIVACY_EVENT));
                }}
              >
                Privacy choices
              </a>
              {billing && <a href={link(READER_BILLING_URL)}>Plans and billing</a>}
              <a href={link("#top")}>Back to top</a>
            </div>
          </div>
        </footer>
        {!preview && Object.entries(stories).map(([key, story]) => (
          <section
            key={key}
            id={`sample-opening-${key}`}
            className="sample-opening"
            data-opening-story={key}
            popover="auto"
            role="dialog"
            aria-labelledby={`sample-opening-title-${key}`}
          >
            <p className="mini-label">{story.genre}</p>
            <h2 id={`sample-opening-title-${key}`}>{story.title}</h2>
            <p>{story.passages[0].text}</p>
            <button type="button" className="room-button secondary" popoverTarget={`sample-opening-${key}`} popoverTargetAction="hide">
              Close sample
            </button>
          </section>
        ))}
        <dialog id="sample-dialog" aria-labelledby="sample-title">
          <div className="reader-banner">
            <picture>
              <source id="sample-picture-source" type="image/avif" />
              <img id="sample-picture" width="724" height="724" alt="" />
            </picture>
            <div className="banner-overlay"></div>
            <div className="reader-identity">
              <p className="room-eyebrow" id="sample-genre"></p>
              <h2 id="sample-title"></h2>
            </div>
          </div>
          <button id="sample-close" className="icon-btn" type="button" aria-label="Close sample" autoFocus>
            <svg aria-hidden="true">
              <use href="#i-close" />
            </svg>
          </button>
          <div className="reader-body">
            <p className="mini-label reader-count" id="sample-count"></p>
            <p id="sample-text"></p>
            <section className="pattern-panel" aria-labelledby="sample-pattern-name">
              <div className="pattern-heading">
                <div>
                  <p className="mini-label">Scene pattern</p>
                  <h3 id="sample-pattern-name"></h3>
                </div>
                <button type="button" id="sample-play" className="pattern-play">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path id="sample-play-icon" d="m5 3 7 5-7 5Z" />
                  </svg>
                  <span id="sample-play-label">Play pattern</span>
                </button>
              </div>
              <p id="sample-rhythm" className="pattern-description"></p>
              <svg
                data-experience-mask
                id="sample-plot"
                className="pattern-plot"
                viewBox="0 0 400 80"
                preserveAspectRatio="none"
                role="img"
                aria-labelledby="sample-plot-title"
                aria-describedby="sample-rhythm"
              >
                <title id="sample-plot-title">Vibration and movement over eight seconds</title>
                <path
                  className="pattern-grid"
                  d="M8 10H392M8 40H392M8 70H392M8 10V70M104 10V70M200 10V70M296 10V70M392 10V70"
                />
                <defs>
                  <clipPath id="sample-plot-window">
                    <rect id="sample-trail-window" x="8" y="0" width="216" height="80" />
                  </clipPath>
                  <g id="sample-cycle">
                    <polyline id="sample-vibration" className="pattern-vibration" />
                    <polyline id="sample-movement" className="pattern-movement" />
                  </g>
                </defs>
                <g clipPath="url(#sample-plot-window)">
                  <g id="sample-scroll">
                    <use href="#sample-cycle" transform="translate(8 0) scale(.96875 1) translate(-8 0)" />
                    <path id="sample-vibration-join" className="pattern-vibration" />
                    <path id="sample-movement-join" className="pattern-movement" />
                    <use href="#sample-cycle" x="384" />
                  </g>
                </g>
                <circle id="sample-vibration-dot" className="pattern-vibration-dot" r="3.8" />
                <path
                  id="sample-movement-dot"
                  className="pattern-movement-dot"
                  d="m0 -4.2 4.2 4.2 -4.2 4.2 -4.2 -4.2Z"
                />
              </svg>
              <div className="pattern-axis" aria-hidden="true">
                <span>8-second pattern</span>
                <span id="sample-now">Now</span>
              </div>
              <div className="pattern-legend">
                <span>
                  <i className="legend-vibration"></i>Vibration
                </span>
                <span>
                  <i className="legend-movement"></i>
                  <span id="sample-movement-label">Movement</span>
                </span>
              </div>
              <p className="pattern-footnote" id="sample-plot-note">
                Extra movement depends on your toy.
              </p>
            </section>
            <div className="reader-actions">
              <button className="room-button secondary" id="sample-previous" type="button">
                Previous passage
              </button>
              <button className="room-button primary" id="sample-next" type="button">
                Next passage
              </button>
            </div>
            <p className="sample-note">Pattern preview · No toy connected</p>
          </div>
          <p className="sr-only" id="sample-status" role="status" aria-atomic="true"></p>
        </dialog>
      </div>
      {!preview && <SiteMetrics />}
    </>
  );
}
