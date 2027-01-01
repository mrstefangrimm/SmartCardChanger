import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

if (!isDevMode()) {
  console.debug = () => {};
  console.info = () => {};
}

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
