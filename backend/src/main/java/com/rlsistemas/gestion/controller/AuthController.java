package com.rlsistemas.gestion.controller;

import com.rlsistemas.gestion.dto.AuthDtos.ChangePasswordRequest;
import com.rlsistemas.gestion.dto.AuthDtos.LoginRequest;
import com.rlsistemas.gestion.dto.AuthDtos.LoginResponse;
import com.rlsistemas.gestion.dto.AuthDtos.UpdateProfileRequest;
import com.rlsistemas.gestion.dto.AuthDtos.UserDto;
import com.rlsistemas.gestion.security.AuthenticatedUser;
import com.rlsistemas.gestion.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Inicio de sesión, perfil de usuario y cambio de contraseña")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Autenticar usuario y obtener token JWT")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request.getEmail(), request.getPassword());
    }

    @GetMapping("/me")
    @Operation(summary = "Obtener perfil del usuario autenticado")
    public UserDto me(@AuthenticationPrincipal AuthenticatedUser user) {
        return authService.me(user.getId());
    }

    @PutMapping("/profile")
    @Operation(summary = "Actualizar nombre, correo y teléfono del usuario autenticado")
    public LoginResponse updateProfile(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody UpdateProfileRequest request) {
        return authService.updateProfile(user.getId(), request);
    }

    @PostMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Subir o actualizar la foto de perfil del usuario autenticado")
    public UserDto uploadAvatar(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam("avatar") MultipartFile avatar) {
        return authService.uploadAvatar(user.getId(), avatar);
    }

    @DeleteMapping("/avatar")
    @Operation(summary = "Eliminar la foto de perfil del usuario autenticado")
    public UserDto removeAvatar(@AuthenticationPrincipal AuthenticatedUser user) {
        return authService.removeAvatar(user.getId());
    }

    @PutMapping("/password")
    @Operation(summary = "Cambiar contraseña del usuario autenticado")
    public Map<String, String> changePassword(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody ChangePasswordRequest request) {
        return authService.changePassword(user.getId(), request.getCurrentPassword(), request.getNewPassword());
    }
}
