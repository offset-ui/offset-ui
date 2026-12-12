export const MORPH = "[view-transition-name:component]";

let source: { card: HTMLElement; href: string } | undefined;

export const remember = (card: HTMLElement, href: string) => {
  source = { card, href };
};

const cardFor = (href: string) => (source?.href === href && source.card.isConnected ? source.card : undefined);

function mark(card: HTMLElement, leaving: boolean) {
  card.style.viewTransitionName = leaving ? "component" : "";
  card.querySelector<HTMLElement>("[data-card-chrome]")!.style.visibility = leaving ? "hidden" : "";
}

export function expand(href: string, show: () => void) {
  const card = cardFor(href);
  if (!card || !document.startViewTransition) return show();
  mark(card, true);
  document.startViewTransition(() => {
    mark(card, false);
    show();
  });
}

export function collapse(href: string, hide: () => void, done: () => void) {
  if (!document.startViewTransition) {
    hide();
    return done();
  }
  const card = cardFor(href);
  const root = document.documentElement;
  root.dataset.collapsing = "";
  document
    .startViewTransition(() => {
      hide();
      if (card) card.style.viewTransitionName = "component";
    })
    .finished.then(() => {
      if (card) card.style.viewTransitionName = "";
      delete root.dataset.collapsing;
      done();
    });
}
