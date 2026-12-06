import {ApplicationConfig, inject, mergeApplicationConfig, provideAppInitializer} from '@angular/core';
import {provideServerRendering, withRoutes} from '@angular/ssr';
import {appConfig} from './app.config';
import {serverRoutes} from './app.routes.server';
import {FirebaseClient} from './services/firebase';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    provideAppInitializer(() => inject(FirebaseClient).hydrateFromServer()),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
