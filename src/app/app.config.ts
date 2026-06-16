import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { Capacitor } from '@capacitor/core';

import { routes } from './app.routes';
import { provideMobile, defineMobileConfig } from '@angular-mobile/core';
import { provideMobileSqlite } from '@angular-mobile/sqlite';
import { provideMobilePwa } from '@angular-mobile/pwa';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideMobile(
      defineMobileConfig({ appName: 'Letrix', offline: true, sync: { strategy: 'background' } }),
    ),
    provideMobileSqlite({
      databaseName: 'app.db',
      // No celular (Android/iOS) usa SQLite NATIVO (persiste no arquivo do app).
      // No web é ignorado (driver WASM). O import fica dentro do ramo nativo, então
      // o bundle web não precisa do plugin.
      capacitorConnection: Capacitor.isNativePlatform()
        ? async () => {
            const { CapacitorSQLite, SQLiteConnection } = await import('@capacitor-community/sqlite');
            return new SQLiteConnection(CapacitorSQLite);
          }
        : undefined,
    }),
    provideMobilePwa(),
  ],
};
