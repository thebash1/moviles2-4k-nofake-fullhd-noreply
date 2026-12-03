package com.rlsistemas.gestion.service;

import com.rlsistemas.gestion.dto.AuthDtos.LoginResponse;
import com.rlsistemas.gestion.dto.AuthDtos.UpdateProfileRequest;
import com.rlsistemas.gestion.dto.AuthDtos.UserDto;
import com.rlsistemas.gestion.exception.AppException;
import com.rlsistemas.gestion.model.UserDocument;
import com.rlsistemas.gestion.repository.UserRepository;
import com.rlsistemas.gestion.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final Path uploadsPath;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.uploads.dir:uploads}") String uploadsDir) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.uploadsPath = Paths.get(uploadsDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadsPath);
        } catch (IOException ignored) {
        }
    }

    public LoginResponse login(String email, String password) {
        if (email == null || password == null) {
            throw new AppException("Credenciales inválidas", 401);
        }
        UserDocument user = userRepository.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new AppException("Credenciales inválidas", 401));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new AppException("Credenciales inválidas", 401);
        }

        String token = jwtService.generateToken(user);
        return new LoginResponse(token, toUserDto(user));
    }

    public UserDto me(Long userId) {
        UserDocument user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("Usuario no encontrado", 404));
        return toUserDto(user);
    }

    public LoginResponse updateProfile(Long userId, UpdateProfileRequest request) {
        UserDocument user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("Usuario no encontrado", 404));

        String cleanName = request.getName() != null ? request.getName().trim() : "";
        String cleanEmail = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        String cleanPhone = request.getPhone() != null && !request.getPhone().trim().isEmpty()
                ? request.getPhone().trim()
                : null;

        if (cleanName.isEmpty()) {
            throw new AppException("El nombre es requerido", 400);
        }
        if (cleanEmail.isEmpty()) {
            throw new AppException("El correo es requerido", 400);
        }

        userRepository.findByEmailIgnoreCase(cleanEmail).ifPresent(existing -> {
            if (!existing.getId().equals(userId)) {
                throw new AppException("Ya existe otro usuario registrado con ese correo", 400);
            }
        });

        user.setName(cleanName);
        user.setEmail(cleanEmail);
        user.setPhone(cleanPhone);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        String freshToken = jwtService.generateToken(user);
        return new LoginResponse(freshToken, toUserDto(user));
    }

    public UserDto uploadAvatar(Long userId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new AppException("Debes seleccionar una imagen", 400);
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new AppException("Solo se permiten archivos de imagen", 400);
        }

        UserDocument user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("Usuario no encontrado", 404));

        String originalName = file.getOriginalFilename();
        String ext = ".jpg";
        if (originalName != null && originalName.contains(".")) {
            ext = originalName.substring(originalName.lastIndexOf(".")).toLowerCase();
        }
        String filename = "avatar_" + userId + "_" + System.currentTimeMillis() + ext;

        try {
            Files.createDirectories(uploadsPath);
            Path target = uploadsPath.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            user.setAvatarUrl("/uploads/" + filename);
            user.setUpdatedAt(Instant.now());
            userRepository.save(user);
            return toUserDto(user);
        } catch (IOException ex) {
            throw new AppException("No se pudo guardar la foto de perfil", 500);
        }
    }

    public UserDto removeAvatar(Long userId) {
        UserDocument user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("Usuario no encontrado", 404));
        user.setAvatarUrl(null);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
        return toUserDto(user);
    }

    public Map<String, String> changePassword(Long userId, String currentPassword, String newPassword) {
        UserDocument user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("Usuario no encontrado", 404));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new AppException("Contraseña actual incorrecta", 400);
        }

        if (newPassword == null || newPassword.trim().length() < 6) {
            throw new AppException("La nueva contraseña debe tener al menos 6 caracteres", 400);
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        return Map.of("message", "Contraseña actualizada");
    }

    private UserDto toUserDto(UserDocument user) {
        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getPhone(),
                user.getAvatarUrl(),
                user.getRole()
        );
    }
}
