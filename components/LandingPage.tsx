"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { setupLanding } from "./landing-demo";
import "./landing.css";

export default function LandingPage({ user }: { user?: Session["user"] }) {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (root.current) return setupLanding(root.current);
  }, []);

  return (
    <div className="yudoku-landing" ref={root}>

  <div className="ambient-bg" aria-hidden="true">
    <div className="ambient-glow"></div>
    <div className="ambient-grain"></div>
  </div>

  <header className="navbar" id="navbar">
    <div className="navbar-inner">
      <div className="nav-left">
        <a href="#top" className="brand" aria-label="Yudoku home">
          <span className="brand-wordmark">yudoku</span>
        </a>
      </div>

      <nav className="nav-center" aria-label="Primary navigation">
        <a href="#features" className="nav-link">Why Yudoku</a>
      </nav>

      <div className="nav-right">
        <a
          href="https://github.com/jerkeyray/yudoku"
          target="_blank"
          rel="noopener noreferrer"
          className="github-pill"
          aria-label="Star Yudoku on GitHub"
        >
          <svg className="icon-gh" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
          </svg>
          <span className="github-pill-label">Star</span>
          <svg className="icon-star" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
          </svg>
        </a>

        <button type="button" className="nav-signin-btn" id="signin-btn" hidden={!!user} onClick={() => router.push("/sign-in")}>
          Sign In
        </button>

        <div className="profile-menu" id="profile-menu" hidden={!user}>
          <button
            type="button"
            className="avatar-btn"
            id="avatar-trigger"
            aria-haspopup="menu"
            aria-expanded="false"
            aria-controls="profile-dropdown"
            aria-label="Account menu"
          >
            <Avatar className="h-full w-full">
              {user?.image && <AvatarImage src={user.image} alt="" />}
              <AvatarFallback>{user?.name?.[0]?.toUpperCase() || "U"}</AvatarFallback>
            </Avatar>
          </button>

          <div className="dropdown" id="profile-dropdown" role="menu" aria-labelledby="avatar-trigger" hidden>
            <div className="dropdown-header">
              <p className="dropdown-name">{user?.name}</p>
              <p className="dropdown-email">{user?.email}</p>
            </div>
            <div className="dropdown-sep" role="separator"></div>
            <a href="/home/profile" className="dropdown-item" role="menuitem">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4"></circle>
                <path d="M5 20a7 7 0 0 1 14 0"></path>
              </svg>
              <span>Profile</span>
            </a>
            <button type="button" className="dropdown-item dropdown-item--danger" role="menuitem" id="signout-btn" onClick={() => signOut({callbackUrl: "/"})}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" x2="9" y1="12" y2="12"></line>
              </svg>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>

  <main id="top">

    <section className="hero">
      <div className="landing-container hero-inner">
        <div className="hero-copy reveal">
          <h1 className="hero-title">
            <span className="hero-line">Escape the algorithm.</span>
            <span className="hero-line hero-line--muted">Complete the course.</span>
          </h1>
          <p className="hero-subtitle">
            Learn from YouTube without losing your place.
          </p>
          <div className="hero-actions">
            <a href={user ? "/home" : "/sign-in"} className="btn-primary">
              <span>{user ? "Continue learning" : "Get started"}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </a>
            <a href="#how-it-works" className="btn-ghost-link">How it works</a>
          </div>
        </div>

        <div className="mockup-wrap reveal reveal-delay-1">
          <p className="mockup-eyebrow">What learning looks like without the algorithm</p>

          <div className="window-shell" id="window-shell" data-mockup-theme="green" role="region" aria-label="Interactive Yudoku course player preview">
            <div className="window-shine" aria-hidden="true"></div>

            <div className="window-chrome">
              <div className="window-dots" aria-hidden="true">
                <span className="dot-close"></span>
                <span className="dot-min"></span>
                <span className="dot-max"></span>
              </div>

              <div className="window-url">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <span className="url-host">yudoku.app</span><span className="url-path" id="mockup-url-path">/home/course/react-mastery</span>
              </div>

              <div className="window-chrome-right" aria-hidden="true"></div>
            </div>

            <div className="workspace">

              <aside className="sidebar" aria-label="Course chapters">
                <div className="course-head">
                  <div className="course-icon" aria-hidden="true">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 7v14"></path>
                      <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"></path>
                    </svg>
                  </div>
                  <div className="course-meta">
                    <p className="course-name">React Mastery</p>
                    <p className="course-sub">3 chapters · 1h 25m</p>
                  </div>
                </div>

                <div className="progress-block">
                  <div className="progress-labels">
                    <span id="progress-text">1 of 3 completed</span>
                    <span className="progress-pct" id="progress-pct">33%</span>
                  </div>
                  <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={33} id="progress-bar-wrap">
                    <div className="progress-fill" id="progress-fill" style={{ width: "33%" }}></div>
                  </div>
                </div>

                <div className="chapter-list" role="tablist" aria-label="Select a chapter">
                  <button type="button" className="chapter-item is-complete" data-index="0" role="tab" aria-selected="false">
                    <span className="chapter-status" aria-hidden="true"></span>
                    <span className="chapter-info">
                      <span className="chapter-title">1. Fundamentals</span>
                      <span className="chapter-dur">12:40</span>
                    </span>
                  </button>

                  <button type="button" className="chapter-item is-active" data-index="1" role="tab" aria-selected="true">
                    <span className="chapter-status" aria-hidden="true"></span>
                    <span className="chapter-info">
                      <span className="chapter-title">2. Advanced Hooks</span>
                      <span className="chapter-dur">45:00</span>
                    </span>
                  </button>

                  <button type="button" className="chapter-item" data-index="2" role="tab" aria-selected="false">
                    <span className="chapter-status" aria-hidden="true"></span>
                    <span className="chapter-info">
                      <span className="chapter-title">3. State Management</span>
                      <span className="chapter-dur">28:15</span>
                    </span>
                  </button>
                </div>

                <div className="sidebar-foot">
                  <span className="sidebar-hint">No sidebar recommendations</span>
                </div>
              </aside>

              <div className="player-column">
                <div className="video-stage" id="video-stage">
                  <div className="stage-grid" aria-hidden="true"></div>
                  <div className="stage-vignette" aria-hidden="true"></div>

                  <div className="stage-top">
                    <span className="stage-chip" id="stage-chip">Chapter 2 of 3</span>
                  </div>

                  <div className="stage-visual" aria-hidden="true">
                    <div className="stage-line stage-line--lg"></div>
                    <div className="stage-line stage-line--md"></div>
                    <div className="stage-line stage-line--sm"></div>
                  </div>

                  <button type="button" className="play-center" id="play-center-btn" aria-label="Play lesson">
                    <svg className="icon-play" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <polygon points="7 4 20 12 7 20 7 4"></polygon>
                    </svg>
                    <svg className="icon-pause" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ display: "none" }}>
                      <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                      <rect x="14" y="4" width="4" height="16" rx="1"></rect>
                    </svg>
                  </button>

                  <div className="player-controls">
                    <button type="button" className="ctrl-btn" id="ctrl-play-btn" aria-label="Play or pause">
                      <svg className="icon-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <polygon points="6 3 20 12 6 21 6 3"></polygon>
                      </svg>
                      <svg className="icon-pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ display: "none" }}>
                        <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                        <rect x="14" y="4" width="4" height="16" rx="1"></rect>
                      </svg>
                    </button>

                    <div className="scrubber" id="scrubber" role="slider" aria-label="Playback progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={32} tabIndex={0}>
                      <div className="scrubber-buffer"></div>
                      <div className="scrubber-fill" id="scrubber-fill" style={{ width: "32%" }}></div>
                      <div className="scrubber-thumb" id="scrubber-thumb" style={{ left: "32%" }}></div>
                    </div>

                    <span className="player-time" id="player-time">14:20 / 45:00</span>

                    <button type="button" className="ctrl-speed" id="speed-btn" aria-label="Playback speed">1x</button>

                    <button type="button" className="ctrl-btn hide-xs" id="mute-btn" aria-label="Toggle mute">
                      <svg className="icon-vol" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                      </svg>
                      <svg className="icon-muted" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "none" }}>
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                        <line x1="22" y1="9" x2="16" y2="15"></line>
                        <line x1="16" y1="9" x2="22" y2="15"></line>
                      </svg>
                    </button>

                    <button type="button" className="ctrl-btn hide-xs" aria-label="Fullscreen">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M15 3h6v6"></path>
                        <path d="m21 3-7 7"></path>
                        <path d="m3 21 7-7"></path>
                        <path d="M9 21H3v-6"></path>
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="lesson-bar">
                  <div className="lesson-bar-meta">
                    <h2 className="lesson-bar-title" id="lesson-title">Chapter 2: Advanced Hooks</h2>
                    <p className="lesson-bar-sub" id="lesson-sub">useCallback, useMemo &amp; custom hook patterns</p>
                  </div>

                  <div className="lesson-bar-actions">
                    <button type="button" className="bar-btn bar-btn--icon" id="prev-btn" aria-label="Previous chapter">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m15 18-6-6 6-6"></path>
                      </svg>
                    </button>

                    <button type="button" className="bar-btn bar-btn--complete" id="complete-btn">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9"></circle>
                        <path d="m8.8 12.2 2.2 2.2 4.4-4.6"></path>
                      </svg>
                      <span id="complete-btn-label">Mark complete</span>
                    </button>

                    <button type="button" className="bar-btn bar-btn--icon" id="next-btn" aria-label="Next chapter">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m9 18 6-6-6-6"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="section section--features" id="features">
      <div className="landing-container container-wide">

        <div className="features-grid">

          <article className="obsidian-card reveal">
            <div className="micro-preview" aria-hidden="true">
              <div className="player-card-mini">
                <span className="player-card-icon">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="7 4 20 12 7 20 7 4"></polygon>
                  </svg>
                </span>
                <span className="player-card-bars">
                  <span className="skel skel-lg"></span>
                  <span className="skel skel-sm"></span>
                </span>
              </div>
            </div>
            <h3 className="card-title">Distraction-free by default</h3>
            <p className="card-desc">No recommendations. No comments. No noise.</p>
          </article>

          <article className="obsidian-card obsidian-card--progress reveal reveal-delay-1">
            <div className="micro-preview micro-preview--col" aria-hidden="true">
              <div className="mini-progress-head">
                <span className="mini-progress-label">COURSE PROGRESS</span>
                <span className="mini-progress-ratio">14 / 20</span>
              </div>
              <div className="mini-progress-track">
                <div className="mini-progress-fill"></div>
              </div>
              <span className="mini-progress-foot">6 lessons remaining</span>
            </div>
            <h3 className="card-title">Progress is explicit</h3>
            <p className="card-desc">You always know what's done and what isn't.</p>
          </article>

          <article className="obsidian-card reveal reveal-delay-2">
            <div className="micro-preview micro-preview--col micro-preview--tight" aria-hidden="true">
              <div className="syllabus-row is-checked">
                <span className="syllabus-num">01</span>
                <span className="syllabus-check">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </span>
                <span className="skel skel-row-1"></span>
              </div>
              <div className="syllabus-row">
                <span className="syllabus-num">02</span>
                <span className="syllabus-ring"></span>
                <span className="skel skel-row-2"></span>
              </div>
              <div className="syllabus-row">
                <span className="syllabus-num">03</span>
                <span className="syllabus-ring"></span>
                <span className="skel skel-row-3"></span>
              </div>
            </div>
            <h3 className="card-title">Structure from chaos</h3>
            <p className="card-desc">Any playlist becomes a clear, finite course.</p>
          </article>
        </div>
      </div>

      <div className="landing-container container-pipeline">
        <div className="pipeline-wrap reveal" id="how-it-works">
          <div className="pipeline-grid">

            <div className="step-card">
              <div className="step-copy">
                <span className="step-eyebrow">01 · Input</span>
                <span className="step-title">Add a playlist</span>
              </div>
              <span className="step-badge" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14"></path>
                  <path d="M12 5v14"></path>
                </svg>
              </span>
            </div>

            <div className="pipeline-connector" aria-hidden="true">
              <div className="connector-track">
                <span className="connector-pulse"></span>
              </div>
              <svg className="connector-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6"></path>
              </svg>
            </div>

            <div className="step-card">
              <div className="step-copy">
                <span className="step-eyebrow">02 · Structure</span>
                <span className="step-title">Get a course</span>
              </div>
              <span className="step-badge" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="8" y1="6" x2="21" y2="6"></line>
                  <line x1="8" y1="12" x2="21" y2="12"></line>
                  <line x1="8" y1="18" x2="21" y2="18"></line>
                  <line x1="3" y1="6" x2="3.01" y2="6"></line>
                  <line x1="3" y1="12" x2="3.01" y2="12"></line>
                  <line x1="3" y1="18" x2="3.01" y2="18"></line>
                </svg>
              </span>
            </div>

            <div className="pipeline-connector pipeline-connector--delayed" aria-hidden="true">
              <div className="connector-track">
                <span className="connector-pulse"></span>
              </div>
              <svg className="connector-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6"></path>
              </svg>
            </div>

            <div className="step-card step-card--finish">
              <div className="step-copy">
                <span className="step-eyebrow">03 · Finish</span>
                <span className="step-title">Complete it</span>
              </div>
              <span className="step-badge step-badge--finish" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="section" id="faq">
      <div className="landing-container container-faq reveal">
        <h2 className="section-heading">Common Questions</h2>

        <div className="accordion" id="faq-accordion">
          <div className="accordion-item">
            <h3 className="accordion-h">
              <button type="button" className="accordion-trigger" aria-expanded="false" aria-controls="faq-0" id="faq-trigger-0">
                <span>How do I turn a YouTube playlist into a course?</span>
                <span className="accordion-plus" aria-hidden="true"></span>
              </button>
            </h3>
            <div className="accordion-panel" id="faq-0" role="region" aria-labelledby="faq-trigger-0">
              <div className="accordion-panel-inner">
                <p>Choose Add Course, give it a title and paste the playlist link. Yudoku imports the videos in order and tracks each lesson you finish.</p>
              </div>
            </div>
          </div>

          <div className="accordion-item">
            <h3 className="accordion-h">
              <button type="button" className="accordion-trigger" aria-expanded="false" aria-controls="faq-1" id="faq-trigger-1">
                <span>Can I use one long course video?</span>
                <span className="accordion-plus" aria-hidden="true"></span>
              </button>
            </h3>
            <div className="accordion-panel" id="faq-1" role="region" aria-labelledby="faq-trigger-1">
              <div className="accordion-panel-inner">
                <p>Yes. Paste the video link and Yudoku turns timestamps in the description into chapters. Each timestamp needs a title, like “0:00 Introduction”. You can jump between chapters and track them individually.</p>
              </div>
            </div>
          </div>

          <div className="accordion-item">
            <h3 className="accordion-h">
              <button type="button" className="accordion-trigger" aria-expanded="false" aria-controls="faq-2" id="faq-trigger-2">
                <span>Which playlists can I import?</span>
                <span className="accordion-plus" aria-hidden="true"></span>
              </button>
            </h3>
            <div className="accordion-panel" id="faq-2" role="region" aria-labelledby="faq-trigger-2">
              <div className="accordion-panel-inner">
                <p>Public and unlisted playlists work. For an unlisted playlist, paste the full link, including the list parameter.</p>
              </div>
            </div>
          </div>

          <div className="accordion-item">
            <h3 className="accordion-h">
              <button type="button" className="accordion-trigger" aria-expanded="false" aria-controls="faq-3" id="faq-trigger-3">
                <span>Can I pick up where I left off?</span>
                <span className="accordion-plus" aria-hidden="true"></span>
              </button>
            </h3>
            <div className="accordion-panel" id="faq-3" role="region" aria-labelledby="faq-trigger-3">
              <div className="accordion-panel-inner">
                <p>Yes. Yudoku saves your playback position as you watch. Reopen the lesson to resume, or save a timestamped note to revisit a specific explanation.</p>
              </div>
            </div>
          </div>

          <div className="accordion-item">
            <h3 className="accordion-h">
              <button type="button" className="accordion-trigger" aria-expanded="false" aria-controls="faq-4" id="faq-trigger-4">
                <span>Is Yudoku free?</span>
                <span className="accordion-plus" aria-hidden="true"></span>
              </button>
            </h3>
            <div className="accordion-panel" id="faq-4" role="region" aria-labelledby="faq-trigger-4">
              <div className="accordion-panel-inner">
                <p>Yes. You can create courses, track progress and save notes for free. Supporting the project is optional.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer className="footer">
    <div className="landing-container footer-inner">
      <p className="footer-tagline">Yudoku is built for people who want to complete what they start.</p>
      <p className="footer-sub">No feeds. No recommendations. No noise.</p>

      <nav className="footer-links" aria-label="Footer navigation">
        <a href="/why-yudoku" className="footer-link">Why Yudoku</a>
        <span className="footer-dot" aria-hidden="true"></span>
        <a href="https://buymeacoffee.com/jerkeyray" target="_blank" rel="noopener noreferrer" className="footer-link">Support the project</a>
        <span className="footer-dot" aria-hidden="true"></span>
        <a href="https://github.com/jerkeyray/yudoku" target="_blank" rel="noopener noreferrer" className="footer-link footer-link--icon">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
          </svg>
          <span>Star on GitHub</span>
        </a>
        <span className="footer-dot" aria-hidden="true"></span>
        <a href="https://jerkeyray.com/" target="_blank" rel="noopener noreferrer" className="footer-link">Built by Aditya Srivastava</a>
      </nav>

      <p className="footer-copy">© 2026 yudoku</p>
    </div>
  </footer>

  <div className="toast" id="toast" role="status" aria-live="polite" hidden></div>

      </div>
  );
}
