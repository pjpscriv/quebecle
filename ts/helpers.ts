export const $ = (selector: string): HTMLElement | null => document.querySelector(selector);
export const $id = (id: string): HTMLElement | null => document.getElementById(id);


export const onClick = (element: HTMLElement | null, handler: (event: MouseEvent) => void): void => {
  element?.addEventListener('click', handler);
};
export const onInput = (element: HTMLElement | null, handler: (event: Event) => void): void => {
  element?.addEventListener('input', handler);
};
export const onEscPress = (handler: (event: KeyboardEvent) => void): void => {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      handler(event);
    }
  });
};
export const onEnterPress = (element: HTMLElement | null, handler: (event: KeyboardEvent) => void): void => {
  element?.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handler(event);
    }
  });
};
