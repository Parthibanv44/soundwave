import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from './auth.service';
import { AuthResponse, User } from '../models/models';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockUser: User = { id: 1, email: 'test@example.com', username: 'TestUser', role: 'USER' };
  const mockAuthResponse: AuthResponse = {
    token: 'test-jwt-token', tokenType: 'Bearer', expiresIn: 86400000, user: mockUser
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { httpMock.verify(); localStorage.clear(); });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return false for isAuthenticated initially', () => {
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('should authenticate user on login', () => {
    service.login('test@example.com', 'password').subscribe(response => {
      expect(response.token).toBe('test-jwt-token');
      expect(service.isAuthenticated()).toBeTrue();
      expect(service.currentUser()?.email).toBe('test@example.com');
    });

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockAuthResponse);
  });

  it('should store token in localStorage after login', () => {
    service.login('test@example.com', 'password').subscribe(() => {
      expect(localStorage.getItem('sw_token')).toBe('test-jwt-token');
    });
    const req = httpMock.expectOne('/api/auth/login');
    req.flush(mockAuthResponse);
  });

  it('should clear state on logout', () => {
    // Set up logged-in state
    localStorage.setItem('sw_token', 'token');
    localStorage.setItem('sw_user', JSON.stringify(mockUser));

    service.logout();

    expect(localStorage.getItem('sw_token')).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.currentUser()).toBeNull();
  });

  it('should register and receive JWT token', () => {
    service.register('new@example.com', 'NewUser', 'pass123').subscribe(response => {
      expect(response.token).toBe('test-jwt-token');
      expect(service.isAuthenticated()).toBeTrue();
    });
    const req = httpMock.expectOne('/api/auth/register');
    expect(req.request.method).toBe('POST');
    req.flush(mockAuthResponse);
  });
});
