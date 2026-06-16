import { Component } from '@angular/core';
import { HomePage } from "./pages/home-page/home-page";
import { MNavigatorOutletComponent, MModalOutletComponent } from "@angular-mobile/router";

@Component({
  selector: 'app-root',
  imports: [HomePage, MNavigatorOutletComponent, MModalOutletComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
