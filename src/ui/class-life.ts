const thoughts = [
  'Cred că o să încep să mănânc cretă',
  'Mai durează mult?',
  'A deschis cineva o pungă. Gata, sunt atent.',
  'Aș întreba la ce pagină suntem, da’ n-am nici cartea.',
  'N-am înțeles nimic, dar am subliniat frumos.',
  'Mi-e foame de la slide-ul trei.',
  'Dacă mă întreabă ceva, zic «depinde».',
  'Cine a zis «mai am o întrebare»? Vreau doar să vorbim.',
  'Am mâncat un iaurt în picioare lângă frigider. Asta a fost micul dejun.',
  'De ce m-am așezat în față? Ce-am vrut să demonstrez?',
  'A zis «pe scurt» acum 20 de minute.',
  'A mai clipit scheletul ăla?',
  'Cât să stau la baie ca să pară normal?',
  'Dacă tac toți, poate ne dă drumul.',
  'Vă rog eu, nu facem turul sălii.',
  'Am plecat din Florești când încă se preda hidrogenul.',
  'Sandvișul meu are mai multă prezență la curs decât mine.',
  'Cred că mi-a chiorăit stomacul fix când a zis «întrebări?»',
  'Mă fac că notez. De fapt desenez un cal. Nu prea seamănă.',
  'Ok, da’ după asta mâncăm ceva sau doar ne ridicăm triști?',
  'Dacă era Băsescu încă președinte nu ajungeam aici',
  "România e o țară condusă de servicii domne'",
  'Pep Guardiola sau Reghecampf?',
  'MARIAN! UNDE E MARIAN?!',
  'De ce miroase a ciorbă? Nu-mi spuneți că e următorul element.',
  'Dacă mai scârțâie scaunul o dată, îi pun nume.',
];

export function classThought(): () => string {
  let remaining = [...thoughts];
  let previous: string | undefined;
  return () => {
    if (!remaining.length) remaining = [...thoughts];
    const next = pick(remaining.filter(line => line !== previous));
    remaining.splice(remaining.indexOf(next), 1);
    previous = next;
    return next;
  };
}

const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)]!;

/** Give visible classmates independent gestures while keeping the room readable. */
export function animateClass(view: HTMLElement, reduced: MediaQueryList): void {
  let timer: number | undefined;
  let visible = false;
  const gestures = new Map<HTMLElement, number>();
  const lastGesture = new WeakMap<HTMLElement, number>();

  function gesture(): void {
    const now = performance.now();
    for (const [seat, end] of gestures) {
      if (end > now && view.contains(seat) && seat.dataset.action) continue;
      delete seat.dataset.action;
      gestures.delete(seat);
    }

    const seats = [...view.querySelectorAll<HTMLElement>('.seat:not(.free)')].filter(seat => {
      const box = seat.getBoundingClientRect();
      return box.top + box.height * .25 > 0 && box.bottom - box.height * .4 < innerHeight;
    });
    const ready = seats.filter(seat => !gestures.has(seat));
    const limit = Math.min(3, Math.ceil(seats.length / 2));
    if (gestures.size < limit && ready.length && !document.querySelector('dialog[open]')) {
      // Prefer classmates who have been still the longest.
      const oldest = Math.min(...ready.map(seat => lastGesture.get(seat) ?? 0));
      const seat = pick(ready.filter(seat => (lastGesture.get(seat) ?? 0) === oldest));
      const neighbor = ready.find(other => other === seat.nextElementSibling);
      const actions = ['nod', 'shift', 'nap'];
      if (seat.querySelector('.coffee')) actions.push('sip', 'sip');
      if (seat.querySelector('.watch-arm')) actions.push('watch', 'watch');
      if (neighbor && gestures.size + 2 <= limit) actions.push('glance');
      const action = pick(actions);

      function move(at: HTMLElement, name: string, duration: number): void {
        at.dataset.action = name;
        gestures.set(at, now + duration);
        lastGesture.set(at, now);
      }

      if (action === 'glance' && neighbor) {
        move(seat, 'right', 2100);
        move(neighbor, 'left', 2100);
      } else {
        const duration = action === 'nap' ? 5100 : 2100;
        move(seat, action, duration);
      }
    }

    timer = window.setTimeout(gesture, 650 + Math.random() * 450);
  }

  function update(): void {
    clearTimeout(timer);
    for (const seat of gestures.keys()) delete seat.dataset.action;
    gestures.clear();
    const active = visible && !document.hidden && !reduced.matches;
    view.classList.toggle('is-active', active);
    if (active) timer = window.setTimeout(gesture, 500);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    update();
  }).observe(view);
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
}
