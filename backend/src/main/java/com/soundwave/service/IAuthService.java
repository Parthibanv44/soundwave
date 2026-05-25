package com.soundwave.service;

import com.soundwave.dto.request.LoginRequest;
import com.soundwave.dto.request.RegisterRequest;
import com.soundwave.dto.response.AuthResponse;

/**
 * Service interface for authentication operations.
 * Controllers depend on this interface; Spring injects AuthServiceImpl at runtime.
 */
public interface IAuthService {

    /**
     * Register a new user and return a JWT token response.
     */
    AuthResponse register(RegisterRequest request);

    /**
     * Authenticate an existing user and return a JWT token response.
     */
    AuthResponse login(LoginRequest request);
}
