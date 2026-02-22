import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NotificationCenterComponent } from './features/notifications/components/notification-center';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NotificationCenterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  protected readonly title = signal('get_connect');

  ngOnInit() {
    // Intentionally left blank so it doesn't auto-fetch
  }
}

