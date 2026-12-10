export const stories = {
  garden: {
    title: "The Midnight Garden",
    genre: "Gothic romance",
    movementLabel: "Rotation",
    passages: [
      {
        pattern: "Edging",
        text: "At midnight, Mara found the greenhouse unlocked. A lamp burned beside the empty chair where she used to sit. Across the glass, someone had traced her name in the mist.",
        rhythm: "The vibration builds and eases back three times as Mara wonders who left the door open. The rotation follows more slowly.",
        vibration: [14, 25, 42, 19, 16, 31, 56, 25, 21, 41, 72, 32, 20],
        movement: [9, 11, 17, 28, 14, 12, 19, 34, 18, 15, 24, 40, 17]
      },
      {
        pattern: "Double pulse",
        text: "Evelyn stepped out from behind the orange tree. She held up the brass key Mara had posted back ten years ago. ‘You might need this again,’ she said, and pressed it into Mara’s palm.",
        rhythm: "Two quick pulses repeat as the key changes hands. The rotation follows in slower waves.",
        vibration: [23, 25, 63, 32, 75, 27, 22, 27, 70, 34, 85, 30, 24],
        movement: [12, 18, 27, 37, 30, 20, 15, 22, 33, 44, 34, 26, 18]
      },
      {
        pattern: "Gentle sway",
        text: "Mara put the key in her pocket. Then she drew the other chair beside her own. They sat with their shoulders touching while the lamp burned low and the oranges brightened into dawn.",
        rhythm: "Long, even waves soften as the two sit together.",
        vibration: [48, 41, 30, 38, 48, 39, 28, 35, 44, 36, 25, 31, 40],
        movement: [22, 29, 34, 28, 21, 25, 31, 24, 18, 23, 27, 21, 16]
      }
    ]
  },
  letter: {
    title: "Yours, in Ink",
    genre: "Love letters",
    movementLabel: "Flexing",
    passages: [
      {
        pattern: "Short pulses",
        text: "Dear Kit, The postman knew your handwriting before I did. He left the envelope dry beneath the mat. I have spent all morning pretending that finishing my tea is more important than opening it.",
        rhythm: "Little bursts break the quiet as Jo puts off opening the letter. The flexing stays gentle.",
        vibration: [14, 14, 38, 15, 13, 13, 43, 17, 15, 15, 48, 16, 14],
        movement: [9, 10, 13, 17, 14, 10, 13, 18, 15, 10, 14, 20, 13]
      },
      {
        pattern: "Steady hold",
        text: "Dear Jo, You asked why I wrote every Thursday. It was the longest I could bear to wait without hearing from you. There. The sentence looks quite short once a person finally writes it.",
        rhythm: "The vibration rises and holds through Kit’s confession. The toy flexes to a slower beat.",
        vibration: [18, 22, 31, 45, 62, 70, 70, 70, 70, 67, 54, 41, 29],
        movement: [11, 15, 24, 32, 25, 18, 27, 37, 29, 20, 27, 34, 22]
      },
      {
        pattern: "Heartbeat",
        text: "Dear Kit, Come on Friday. I will be on platform two with no book to hide behind. Bring that dreadful blue scarf so I can spot you before the train has quite stopped. Yours, Jo.",
        rhythm: "A quick beat and a softer echo repeat as Jo writes her answer.",
        vibration: [19, 60, 28, 44, 17, 20, 64, 30, 46, 19, 23, 68, 32, 48, 20],
        movement: [13, 19, 30, 20, 16, 14, 20, 34, 21, 17, 16, 22, 36, 23, 18]
      }
    ]
  },
  stars: {
    title: "Under Glass Stars",
    genre: "Romantic fantasy",
    movementLabel: "Thrusting",
    passages: [
      {
        pattern: "Slow swell",
        text: "In the roof of the observatory, a glass star had gone dark. Sera climbed the ladder with a match. From the floor below, the new astronomer gave her the wrong constellation and a very lovely smile.",
        rhythm: "Two slow waves grow a little stronger as Sera catches the astronomer’s smile.",
        vibration: [14, 19, 30, 38, 32, 22, 17, 24, 37, 46, 39, 28, 21],
        movement: [9, 10, 14, 22, 26, 21, 14, 12, 16, 24, 30, 26, 18]
      },
      {
        pattern: "Climax",
        text: "‘Come and see,’ Sera called. Tomas climbed until they shared the top rung. He held the match while she cupped her hands around his, and a second sky kindled in the glass above them.",
        rhythm: "As the glass sky lights up, both patterns climb to one strong peak and ease away.",
        vibration: [19, 24, 32, 43, 56, 70, 83, 94, 96, 88, 69, 47, 29],
        movement: [10, 14, 18, 24, 34, 45, 59, 74, 84, 79, 60, 36, 17]
      },
      {
        pattern: "Afterglow",
        text: "When the match went out, neither of them moved. A little blue planet turned above Tomas’s ear. Sera meant to tell him its name. Instead she said, ‘Tomorrow?’ and heard his quiet yes.",
        rhythm: "The waves grow smaller after Tomas says yes. The thrusting slows with them.",
        vibration: [62, 70, 52, 58, 42, 47, 34, 39, 28, 32, 22, 25, 18],
        movement: [39, 43, 33, 36, 27, 29, 22, 24, 18, 19, 14, 16, 12]
      }
    ]
  }
};

export function mountReadingRoom(root, preview = false) {
  const dialog = root.querySelector("#sample-dialog");
  if (!dialog) return;
  const field = id => root.querySelector("#sample-" + id);
  const events = new AbortController();
  const listen = (target, type, listener) => target.addEventListener(type, listener, {signal: events.signal});
  const previous = field("previous");
  const next = field("next");
  const close = field("close");
  const status = field("status");
  const picture = field("picture");
  const play = field("play");
  const playLabel = field("play-label");
  const playIcon = field("play-icon");
  const scrollLayer = field("scroll");
  const vibrationDot = field("vibration-dot");
  const movementDot = field("movement-dot");
  const trail = field("trail-window");
  const plotLeft = trail.x.baseVal.value;
  const cycleWidth = 384;
  const headX = plotLeft + trail.width.baseVal.value;
  vibrationDot.setAttribute("cx", headX);
  field("now").style.left = (100 * headX / field("plot").viewBox.baseVal.width) + "%";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 8000;
  const icons = {
    play: "m4 2 9 6-9 6Z",
    pause: "M4 3h2.4v10H4zM9.6 3H12v10H9.6z",
    step: "m3 3 7 5-7 5zM11.5 3h1.7v10h-1.7z"
  };

  let active;
  let opener;
  let passageIndex = 0;
  let backdropStart = false;
  let frame = null;
  let progress = 0;
  let startedAt = 0;

  function levelAt(levels, time) {
    const position = time * (levels.length - 1);
    const index = Math.floor(position);
    const from = levels[index];
    const to = levels[Math.min(index + 1, levels.length - 1)];
    const blend = (1 - Math.cos(Math.PI * (position - index))) / 2;
    return from + (to - from) * blend;
  }

  function chartY(levels, time) {
    return 70 - 0.60 * levelAt(levels, time);
  }

  function drawLine(levels) {
    const samples = 144;
    return Array.from({length: samples + 1}, (_, index) => {
      const time = index / samples;
      return (plotLeft + cycleWidth * time).toFixed(2) + "," + chartY(levels, time).toFixed(2);
    }).join(" ");
  }

  root.querySelectorAll(".story-card[data-sample]").forEach(card => {
    const chart = card.querySelector(".card-pattern");
    if (!chart) return;
    const passage = stories[card.dataset.sample].passages[0];
    chart.querySelector(".pattern-vibration").setAttribute("points", drawLine(passage.vibration));
    chart.querySelector(".pattern-movement").setAttribute("points", drawLine(passage.movement));
  });

  if (preview) return;

  function setTrack(name, levels) {
    field(name).setAttribute("points", drawLine(levels));
    // Join the outgoing overview to the incoming trace. The actual eight-second
    // playback retains the passage's original levels, including its final beat.
    const end = chartY(levels, 1);
    const start = chartY(levels, 0);
    field(name + "-join").setAttribute("d", `M380 ${end} C386 ${end} 386 ${start} 392 ${start}`);
  }

  function updateWaveform() {
    const scene = active.passages[passageIndex];
    // Keep the current beat at the end of the trail while its history scrolls left.
    const liveSampleX = plotLeft + cycleWidth * (1 + progress);
    scrollLayer.setAttribute("transform", "translate(" + (headX - liveSampleX) + " 0)");
    vibrationDot.setAttribute("cy", chartY(scene.vibration, progress));
    const y = chartY(scene.movement, progress);
    movementDot.setAttribute("transform", "translate(" + headX + " " + y + ")");
  }

  function updatePlayControl() {
    let label;
    let icon = "play";
    if (frame !== null) {
      label = "Pause pattern";
      icon = "pause";
    } else if (reducedMotion.matches) {
      label = progress >= 1 ? "Start again" : "Next beat";
      icon = "step";
    } else if (progress >= 1) {
      label = "Replay pattern";
    } else {
      label = progress > 0 ? "Resume pattern" : "Play pattern";
    }
    playLabel.textContent = label;
    playIcon.setAttribute("d", icons[icon]);
  }

  function pausePattern() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    updatePlayControl();
  }

  function animate(now) {
    progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
    updateWaveform();
    if (progress < 1) {
      frame = requestAnimationFrame(animate);
    } else {
      frame = null;
      updatePlayControl();
    }
  }

  listen(play, "click", () => {
    if (frame !== null) {
      pausePattern();
      return;
    }
    if (reducedMotion.matches) {
      progress = progress >= 1 ? 0 : Math.min(1, progress + .125);
      updateWaveform();
      updatePlayControl();
      status.textContent = "Pattern at " + Math.round(progress * 8) + " of 8 seconds.";
      return;
    }
    if (progress >= 1) progress = 0;
    startedAt = performance.now() - progress * duration;
    frame = requestAnimationFrame(animate);
    updatePlayControl();
  });

  listen(reducedMotion, "change", pausePattern);
  listen(document, "visibilitychange", () => {
    if (document.hidden && frame !== null) pausePattern();
  });

  function renderPassage() {
    const passage = active.passages[passageIndex];
    const count = "Passage " + (passageIndex + 1) + " of " + active.passages.length;
    field("count").textContent = count;
    field("text").textContent = passage.text;
    field("pattern-name").textContent = passage.pattern;
    field("rhythm").textContent = passage.rhythm;
    field("movement-label").textContent = active.movementLabel;
    field("plot-note").textContent = active.movementLabel + " is shown for toys that support it.";
    field("plot-title").textContent = passage.pattern + " across eight seconds. The moving tips show the current beat near the middle. The solid vibration line and dashed " + active.movementLabel.toLowerCase() + " line trail off to the left.";
    setTrack("vibration", passage.vibration);
    setTrack("movement", passage.movement);
    progress = 0;
    pausePattern();
    updateWaveform();
    if (passageIndex === 0 && previous === document.activeElement) next.focus({preventScroll: true});
    previous.disabled = passageIndex === 0;
    next.textContent = passageIndex === active.passages.length - 1 ? "Finish sample" : "Next passage";
    status.textContent = count + ". " + passage.pattern + ".";
  }

  function openSample(trigger) {
    const sample = trigger.dataset.sample;
    opener = trigger;
    active = stories[sample];
    passageIndex = 0;
    field("title").textContent = active.title;
    field("genre").textContent = active.genre;
    field("picture-source").srcset = "/images/reading-room/" + sample + "-724.avif";
    picture.src = "/images/reading-room/" + sample + ".webp";
    picture.alt = "";
    renderPassage();
    document.body.classList.add("reading-room-dialog-open");
    dialog.showModal();
    dialog.scrollTop = 0;
    close.focus({preventScroll: true});
  }

  listen(root, "click", event => {
    const trigger = event.target.closest("[data-sample]");
    if (!trigger || !Object.hasOwn(stories, trigger.dataset.sample) || dialog.open) return;
    event.preventDefault();
    openSample(trigger);
  });

  // A native first passage may already be open when the interactive reader mounts.
  if (typeof HTMLElement.prototype.showPopover === "function") {
    const opening = root.querySelector(".sample-opening:popover-open");
    if (opening) {
      const sample = opening.dataset.openingStory;
      const focused = document.activeElement?.closest("[data-sample]");
      const trigger = focused?.dataset.sample === sample ? focused : root.querySelector(`.story-card[data-sample="${sample}"]`);
      opening.hidePopover();
      if (trigger) openSample(trigger);
    }
  }

  function goToPassage(index) {
    passageIndex = index;
    renderPassage();
    const count = field("count");
    const top = count.getBoundingClientRect().top - dialog.getBoundingClientRect().top;
    if (top < 0) {
      dialog.scrollTop += top - 16;
      count.tabIndex = -1;
      count.focus({preventScroll: true});
    }
  }
  listen(previous, "click", () => {
    if (passageIndex === 0) return;
    goToPassage(passageIndex - 1);
  });
  listen(next, "click", () => {
    if (passageIndex === active.passages.length - 1) {
      dialog.close();
      return;
    }
    goToPassage(passageIndex + 1);
  });
  listen(close, "click", () => dialog.close());
  function onBackdrop(event) {
    if (event.target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX >= rect.right ||
      event.clientY < rect.top || event.clientY >= rect.bottom;
  }
  listen(dialog, "pointerdown", event => { backdropStart = onBackdrop(event); });
  listen(dialog, "click", event => {
    if (backdropStart && onBackdrop(event)) dialog.close();
    backdropStart = false;
  });
  listen(dialog, "close", () => {
    pausePattern();
    document.body.classList.remove("reading-room-dialog-open");
    backdropStart = false;
    status.textContent = "";
    if (opener?.isConnected) opener.focus({preventScroll: true});
  });

  const navigation = root.querySelector("#site-nav");
  const menuToggle = root.querySelector(".menu-toggle");

  function setMenu(open) {
    navigation.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menuToggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  }

  listen(menuToggle, "click", () => {
    const opening = menuToggle.getAttribute("aria-expanded") !== "true";
    setMenu(opening);
    if (opening) navigation.querySelector("a[href]")?.focus({preventScroll: true});
  });
  listen(document, "focusin", event => {
    if (!navigation.contains(event.target) && event.target !== menuToggle) setMenu(false);
  });
  listen(navigation, "click", () => setMenu(false));
  listen(document, "keydown", event => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      // Close only the menu. Escape must not also dismiss the first-visit dialog.
      event.preventDefault();
      setMenu(false);
      menuToggle.focus();
    }
  });
  listen(document, "click", event => {
    if (!event.target.closest(".topbar")) setMenu(false);
  });
  listen(matchMedia("(max-width: 780px)"), "change", () => setMenu(false));
  return () => {
    events.abort();
    if (frame !== null) cancelAnimationFrame(frame);
    document.body.classList.remove("reading-room-dialog-open");
  };
}
