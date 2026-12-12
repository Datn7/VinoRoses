import { Component, input } from '@angular/core';

/** Small inline line-icon set (stroke = currentColor). */
const PATHS: Record<string, string> = {
  bag: 'M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01',
  leaf: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Zm-3 9 2 2 4-4',
  pen: 'M4 20l4-1 11-11-3-3L5 16l-1 4ZM14 7l3 3',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z',
  ring: 'M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM9 4h6l-3 5-3-5Z',
  glass: 'M8 3h8l-1 7a3 3 0 0 1-6 0L8 3Zm4 10v7m-4 0h8',
  cake: 'M4 20h16v-7H4v7Zm2-7V10h12v3M12 10V7m0-3v.01M4 16c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0',
  feather: 'M20 4c-8 0-13 5-13 13v3M7 17h7c3-3 5-7 6-13M9 13h7',
  dove: 'M3 14c4 0 6-2 8-6 1 3 3 5 7 5l3-2-1 4c-2 3-6 5-10 5-3 0-5-2-7-6Z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  pin: 'M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12Zm0-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  instagram: 'M4 8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Zm8 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5-1.5v.01',
  facebook: 'M14 21v-8h3l.5-3.5H14V7.5c0-1 .4-1.7 1.8-1.7H18V2.7A24 24 0 0 0 15.3 2.5C12.6 2.5 11 4 11 7v2.5H8V13h3v8',
  tiktok: 'M14 3v12a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 3 2.5 5 5.5 5',
  check: 'M5 12l5 5 9-10',
  trash: 'M5 7h14M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2h-2',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3Zm11-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  diamond: 'M6 4h12l3 5-9 11L3 9l3-5ZM3 9h18M9 4l3 16 3-16',
  perfume: 'M9 3h6v3H9zM10 6v2M14 6v2M6 8h12v12H6zM9 13h6',
  lipstick: 'M9 21V11h6v10zM10 11V6l4-2v7M8 21h8',
  handbag: 'M4 9h16l-1.5 11h-13L4 9Zm4 0V7a4 4 0 0 1 8 0v2',
  car: 'M3 15l2-5c.5-1.2 1.5-2 3-2h6c1.5 0 2.7.7 3.5 2l3.5 1v4H3Zm4 0a2 2 0 1 0 0 .01M17 15a2 2 0 1 0 0 .01M8 8l-1 3h12',
  repeat: 'M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3m13-3v2a4 4 0 0 1-4 4H4',
};

@Component({
  selector: 'app-icon',
  template: `<svg
    viewBox="0 0 24 24"
    [attr.width]="size()"
    [attr.height]="size()"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path [attr.d]="path()" />
  </svg>`,
  host: { class: 'icon' },
})
export class Icon {
  readonly name = input.required<string>();
  readonly size = input(22);
  protected path() {
    return PATHS[this.name()] ?? '';
  }
}
