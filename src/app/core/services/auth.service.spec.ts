import { TestBed } from '@angular/core/testing';
import { AuthService, User } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let localStorageSpy: jasmine.SpyObj<Storage>;

  beforeEach(() => {
    // Create a spy object for localStorage
    localStorageSpy = jasmine.createSpyObj('localStorage', ['getItem', 'setItem', 'removeItem', 'clear']);
    
    // Replace the global localStorage with our spy
    spyOnProperty(window, 'localStorage', 'get').and.returnValue(localStorageSpy);
    
    // Default: return null (not logged in)
    localStorageSpy.getItem.and.returnValue(null);

    TestBed.configureTestingModule({
      providers: [AuthService]
    });
    
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorageSpy.clear();
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with logged out state when localStorage is empty', () => {
      expect(service.isLoggedIn()).toBe(false);
      expect(service.getCurrentUser()).toBeUndefined();
    });

    it('should initialize with logged in state from localStorage', () => {
      const storedState = {
        isLoggedIn: true,
        user: { username: 'testuser' }
      };
      localStorageSpy.getItem.and.returnValue(JSON.stringify(storedState));
      
      const newService = new AuthService();
      
      expect(newService.isLoggedIn()).toBe(true);
      expect(newService.getCurrentUser()).toEqual({ username: 'testuser' });
    });

    it('should handle corrupted localStorage data gracefully', () => {
      localStorageSpy.getItem.and.returnValue('invalid json{');
      
      const newService = new AuthService();
      
      expect(newService.isLoggedIn()).toBe(false);
    });
  });

  describe('login', () => {
    it('should log in with valid username and password', () => {
      service.login('testuser', 'password123');
      
      expect(service.isLoggedIn()).toBe(true);
      expect(service.getCurrentUser()).toEqual({ username: 'testuser' });
    });

    it('should trim username', () => {
      service.login('  testuser  ', 'password');
      
      expect(service.getCurrentUser()?.username).toBe('testuser');
    });

    it('should throw error for empty username', () => {
      expect(() => service.login('', 'password')).toThrowError('Username is required');
    });

    it('should throw error for whitespace-only username', () => {
      expect(() => service.login('   ', 'password')).toThrowError('Username is required');
    });

    it('should accept any password (cosmetic auth)', () => {
      service.login('testuser', '');
      expect(service.isLoggedIn()).toBe(true);
      
      service.logout();
      
      service.login('testuser', 'any-password-works');
      expect(service.isLoggedIn()).toBe(true);
    });

    it('should persist login state to localStorage', () => {
      service.login('testuser', 'password');
      
      expect(localStorageSpy.setItem).toHaveBeenCalledWith(
        'qikAuthState',
        jasmine.stringContaining('testuser')
      );
    });

    it('should update isLoggedIn$ observable', (done) => {
      service.isLoggedIn$.subscribe(isLoggedIn => {
        if (isLoggedIn) {
          expect(isLoggedIn).toBe(true);
          done();
        }
      });
      
      service.login('testuser', 'password');
    });

    it('should update currentUser$ observable', (done) => {
      let emissionCount = 0;
      
      service.currentUser$.subscribe(user => {
        emissionCount++;
        if (emissionCount === 2) {
          expect(user).toEqual({ username: 'testuser' });
          done();
        }
      });
      
      service.login('testuser', 'password');
    });
  });

  describe('logout', () => {
    beforeEach(() => {
      service.login('testuser', 'password');
    });

    it('should log out user', () => {
      service.logout();
      
      expect(service.isLoggedIn()).toBe(false);
      expect(service.getCurrentUser()).toBeUndefined();
    });

    it('should persist logout state to localStorage', () => {
      service.logout();
      
      expect(localStorageSpy.setItem).toHaveBeenCalledWith(
        'qikAuthState',
        jasmine.stringContaining('false')
      );
    });

    it('should update isLoggedIn$ observable', (done) => {
      let emissionCount = 0;
      
      service.isLoggedIn$.subscribe(isLoggedIn => {
        emissionCount++;
        // First emission: true (from login)
        // Second emission: false (from logout)
        if (emissionCount === 2 && !isLoggedIn) {
          expect(isLoggedIn).toBe(false);
          done();
        }
      });
      
      service.logout();
    });

    it('should update currentUser$ observable', (done) => {
      setTimeout(() => {
        let emissionCount = 0;
        
        service.currentUser$.subscribe(user => {
          emissionCount++;
          // First emission: current user (from login in beforeEach)
          // Second emission: undefined (from logout)
          if (emissionCount === 2 && user === undefined) {
            expect(user).toBeUndefined();
            done();
          }
        });
        
        service.logout();
      }, 50);
    });

    it('should be idempotent (can logout multiple times)', () => {
      service.logout();
      service.logout();
      
      expect(service.isLoggedIn()).toBe(false);
    });
  });

  describe('isLoggedIn (synchronous)', () => {
    it('should return false when not logged in', () => {
      expect(service.isLoggedIn()).toBe(false);
    });

    it('should return true when logged in', () => {
      service.login('testuser', 'password');
      expect(service.isLoggedIn()).toBe(true);
    });
  });

  describe('getCurrentUser (synchronous)', () => {
    it('should return undefined when not logged in', () => {
      expect(service.getCurrentUser()).toBeUndefined();
    });

    it('should return user when logged in', () => {
      service.login('testuser', 'password');
      const user = service.getCurrentUser();
      
      expect(user).toBeDefined();
      expect(user?.username).toBe('testuser');
    });
  });

  describe('state persistence', () => {
    it('should persist login across service instances', () => {
      service.login('testuser', 'password');
      
      // Simulate app reload by creating new service instance
      localStorageSpy.getItem.and.returnValue(JSON.stringify({
        isLoggedIn: true,
        user: { username: 'testuser' }
      }));
      
      const newService = new AuthService();
      
      expect(newService.isLoggedIn()).toBe(true);
      expect(newService.getCurrentUser()?.username).toBe('testuser');
    });
  });
});
