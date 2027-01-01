import { Component, output, signal } from '@angular/core';

@Component({
  selector: 'lib-overlaybutton',
  standalone: true,
  imports: [],
  templateUrl: './overlaybutton.html',
  styleUrl: './overlaybutton.css',
})
export class Overlaybutton {
  readonly notify = output<OverlaybuttonClickArgs>();

  readonly open = signal(false);

  onButtonClick(): void {
    this.open.update((v) => !v);

    this.notify.emit(new OverlaybuttonClickArgs(this.open()));
  }
}

export class OverlaybuttonClickArgs {
  constructor(public open: boolean) {}
}
