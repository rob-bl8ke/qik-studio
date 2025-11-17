import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { ShellComponent } from './shell.component';
import { AuthService, User } from '../../services/auth.service';

describe('ShellComponent', () => {
  let component: ShellComponent;
  let fixture: ComponentFixture<ShellComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let isLoggedInSubject: BehaviorSubject<boolean>;
  let currentUserSubject: BehaviorSubject<User | undefined>;

  beforeEach(async () => {
    isLoggedInSubject = new BehaviorSubject<boolean>(false);
    currentUserSubject = new BehaviorSubject<User | undefined>(undefined);

    authServiceSpy = jasmine.createSpyObj('AuthService', ['logout'], {
      isLoggedIn$: isLoggedInSubject.asObservable(),
      currentUser$: currentUserSubject.asObservable()
    });

    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display login button when not logged in', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const loginButton = compiled.querySelector('button');
    
    expect(loginButton?.textContent).toContain('Login');
  });

  it('should display username when logged in', () => {
    isLoggedInSubject.next(true);
    currentUserSubject.next({ username: 'testuser' });
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement as HTMLElement;
    const userButton = compiled.querySelector('button');
    
    expect(userButton?.textContent).toContain('testuser');
  });

  it('should navigate to login when login button clicked', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const loginButton = compiled.querySelector('button') as HTMLButtonElement;
    
    loginButton.click();
    
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should call logout when logout clicked', () => {
    isLoggedInSubject.next(true);
    currentUserSubject.next({ username: 'testuser' });
    fixture.detectChanges();
    
    component.onLogout();
    
    expect(authServiceSpy.logout).toHaveBeenCalled();
  });

  it('should expose isLoggedIn$ observable', (done) => {
    component.isLoggedIn$.subscribe(isLoggedIn => {
      expect(isLoggedIn).toBe(false);
      done();
    });
  });

  it('should expose currentUser$ observable', (done) => {
    component.currentUser$.subscribe(user => {
      expect(user).toBeUndefined();
      done();
    });
  });
});
