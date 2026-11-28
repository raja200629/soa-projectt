package com.klu.service;

import com.klu.dto.AuthDtos.*;
import com.klu.entity.User;
import com.klu.exception.ApiExceptions.ResourceNotFoundException;
import com.klu.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toResponse(user);
    }

    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setName(request.name().trim());
        user.setPhone(request.phone() != null ? request.phone().trim() : null);

        User updated = userRepository.save(user);
        return toResponse(updated);
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public UserStatsResponse getUserStats() {
        long total = userRepository.count();
        long admins = userRepository.countByRole("ADMIN");
        long users = userRepository.countByRole("USER");
        return new UserStatsResponse(total, admins, users);
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}
