import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['login']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [
        LoginComponent,
        ReactiveFormsModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty form', () => {
    expect(component.loginForm.value).toEqual({
      username: '',
      password: ''
    });
  });

  it('should mark form as invalid when empty', () => {
    expect(component.loginForm.valid).toBe(false);
  });

  it('should validate username is required', () => {
    const username = component.username;
    expect(username?.hasError('required')).toBe(true);
    
    username?.setValue('test');
    expect(username?.hasError('required')).toBe(false);
  });

  it('should validate username minimum length', () => {
    const username = component.username;
    username?.setValue('ab');
    
    expect(username?.hasError('minlength')).toBe(true);
    
    username?.setValue('abc');
    expect(username?.hasError('minlength')).toBe(false);
  });

  it('should validate password is required', () => {
    const password = component.password;
    expect(password?.hasError('required')).toBe(true);
    
    password?.setValue('test');
    expect(password?.hasError('required')).toBe(false);
  });

  it('should call authService.login on valid form submission', () => {
    component.loginForm.setValue({
      username: 'testuser',
      password: 'password123'
    });
    
    component.onSubmit();
    
    expect(authServiceSpy.login).toHaveBeenCalledWith('testuser', 'password123');
  });

  it('should navigate to /bundles after successful login', () => {
    component.loginForm.setValue({
      username: 'testuser',
      password: 'password123'
    });
    
    component.onSubmit();
    
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/bundles']);
  });

  it('should not call login when form is invalid', () => {
    component.loginForm.setValue({
      username: '',
      password: ''
    });
    
    component.onSubmit();
    
    expect(authServiceSpy.login).not.toHaveBeenCalled();
  });

  it('should display error message when login fails', () => {
    authServiceSpy.login.and.throwError('Username is required');
    
    component.loginForm.setValue({
      username: 'test',
      password: 'password'
    });
    
    component.onSubmit();
    
    expect(component.errorMessage).toBeTruthy();
  });

  it('should clear error message on subsequent valid submission', () => {
    authServiceSpy.login.and.throwError('Test error');
    
    component.loginForm.setValue({
      username: 'test',
      password: 'password'
    });
    component.onSubmit();
    
    expect(component.errorMessage).toBeTruthy();
    
    authServiceSpy.login.and.stub();
    component.loginForm.setValue({
      username: 'testuser',
      password: 'password'
    });
    component.onSubmit();
    
    expect(routerSpy.navigate).toHaveBeenCalled();
  });
});
