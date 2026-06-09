import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-start',
  standalone: true,
  template: ''
})
export class StartPage implements OnInit {

  constructor(
    private router: Router,
    private auth: AuthService
  ) {}

  async ngOnInit() {

    await new Promise(r => setTimeout(r, 150));

    const isLogged = await this.auth.getUser();

    if (isLogged) {
      this.router.navigateByUrl('/home', { replaceUrl: true });
    } else {
      this.router.navigateByUrl('/login', { replaceUrl: true });
    }
  }
}