package com.klu.service;

import com.klu.entity.User;
import com.klu.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class UserDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserDataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@recurringflex.com")) {
            User admin = new User(
                    "RecurringFlex Admin",
                    "admin@recurringflex.com",
                    passwordEncoder.encode("Admin@123"),
                    "+91 9876543210",
                    "ADMIN"
            );
            userRepository.save(admin);
        }

        if (!userRepository.existsByEmail("user@recurringflex.com")) {
            User demoUser = new User(
                    "Aarav Sharma",
                    "user@recurringflex.com",
                    passwordEncoder.encode("User@123"),
                    "+91 9876501234",
                    "USER"
            );
            userRepository.save(demoUser);
        }
    }
}
