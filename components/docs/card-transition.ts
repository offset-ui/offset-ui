export const MORPH = "[view-transition-name:component]";

const WAIT_MS = 250;

let source: { card: HTMLElement; href: string } | undefined;

export const remember = (card: HTMLElement, href: string) => {
  source = { card, href };
};

// Closing a dialog only hands focus back to the element that opened it; a click on the card never focused anything.
const restoreFocus = (card?: HTMLElement) => card?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });

const cardFor = (href: string) => (source?.href === href && source.card.isConnected ? source.card : undefined);

// The demo is named on its own, in the card and in the viewer, so the one component travels between them.
function nameDemo(card: HTMLElement, named: boolean) {
  const demo = card.querySelector<HTMLElement>("[data-fitted]");
  if (demo) demo.style.viewTransitionName = named ? "demo" : "";
}

function mark(card: HTMLElement, leaving: boolean) {
  card.style.viewTransitionName = leaving ? "component" : "";
  nameDemo(card, leaving);
  card.querySelector<HTMLElement>("[data-card-chrome]")!.style.visibility = leaving ? "hidden" : "";
}

// The new snapshot is taken as soon as this resolves, so wait until the live demo is mounted and fitted.
// The page does not render meanwhile, so this polls with a timer rather than animation frames.
function demoReady(dialog: HTMLElement) {
  return new Promise<void>((done) => {
    const stage = dialog.querySelector("[data-demo=inline]");
    const start = performance.now();
    const check = () => (!stage || stage.querySelector("[data-fitted]") || performance.now() - start > WAIT_MS ? done() : setTimeout(check, 16));
    check();
  });
}

// A transition that cannot run (a hidden tab, say) still applies the change; its `ready` rejection is expected.
function transition(update: () => void | Promise<void>) {
  const run = document.startViewTransition(update);
  run.ready.catch(() => {});
  return run;
}

export function expand(href: string, dialog: HTMLDialogElement) {
  const card = cardFor(href);
  if (!card || !document.startViewTransition) return dialog.showModal();
  mark(card, true);
  transition(async () => {
    mark(card, false);
    dialog.showModal();
    await demoReady(dialog);
  });
}

export function collapse(href: string, hide: () => void, done: () => void) {
  const card = cardFor(href);
  if (!card || !document.startViewTransition) {
    hide();
    restoreFocus(card);
    return done();
  }
  const root = document.documentElement;
  root.dataset.collapsing = "";
  transition(() => {
    hide();
    card.style.viewTransitionName = "component";
    nameDemo(card, true);
  }).finished.finally(() => {
    card.style.viewTransitionName = "";
    nameDemo(card, false);
    delete root.dataset.collapsing;
    restoreFocus(card);
    done();
  });
}
