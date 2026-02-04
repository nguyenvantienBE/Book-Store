package com.nguyenvantien.demo.config;

import com.nguyenvantien.demo.entity.Book;
import com.nguyenvantien.demo.entity.Role;
import com.nguyenvantien.demo.entity.RoleName;
import com.nguyenvantien.demo.entity.User;
import com.nguyenvantien.demo.repository.BookRepository;
import com.nguyenvantien.demo.repository.RoleRepository;
import com.nguyenvantien.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final BookRepository bookRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedRoles();
        seedAdmin();
        seedBooks();
    }

    private void seedRoles() {
        if (roleRepository.count() == 0) {
            Role userRole = new Role(null, RoleName.ROLE_USER);
            Role adminRole = new Role(null, RoleName.ROLE_ADMIN);

            roleRepository.save(userRole);
            roleRepository.save(adminRole);

            log.info("Roles seeded successfully");
        }
    }

    private void seedAdmin() {
        String adminEmail = "admin@bookstore.com";

        if (!userRepository.existsByEmail(adminEmail)) {
            Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                    .orElseThrow(() -> new RuntimeException("Admin role not found"));

            User admin = User.builder()
                    .email(adminEmail)
                    .password(passwordEncoder.encode("admin123"))
                    .active(true)
                    .roles(Set.of(adminRole))
                    .build();

            userRepository.save(admin);

            log.info("Admin user created: {} / admin123", adminEmail);
        }
    }

    private void seedBooks() {
        if (bookRepository.count() == 0) {
            Book book1 = Book.builder()
                    .title("Clean Code")
                    .author("Robert C. Martin")
                    .category("Programming")
                    .price(new BigDecimal("45.99"))
                    .quantity(15)
                    .description("A Handbook of Agile Software Craftsmanship")
                    .build();

            Book book2 = Book.builder()
                    .title("Design Patterns")
                    .author("Erich Gamma")
                    .category("Programming")
                    .price(new BigDecimal("54.99"))
                    .quantity(10)
                    .description("Elements of Reusable Object-Oriented Software")
                    .build();

            Book book3 = Book.builder()
                    .title("The Pragmatic Programmer")
                    .author("Andrew Hunt")
                    .category("Programming")
                    .price(new BigDecimal("42.99"))
                    .quantity(20)
                    .description("Your Journey to Mastery")
                    .build();

            Book book4 = Book.builder()
                    .title("Introduction to Algorithms")
                    .author("Thomas H. Cormen")
                    .category("Computer Science")
                    .price(new BigDecimal("89.99"))
                    .quantity(8)
                    .description("A comprehensive introduction to algorithms and data structures")
                    .build();

            Book book5 = Book.builder()
                    .title("Effective Java")
                    .author("Joshua Bloch")
                    .category("Programming")
                    .price(new BigDecimal("49.99"))
                    .quantity(12)
                    .description("Best practices for Java programming language")
                    .build();

            bookRepository.save(book1);
            bookRepository.save(book2);
            bookRepository.save(book3);
            bookRepository.save(book4);
            bookRepository.save(book5);

            log.info("Sample books seeded successfully");
        }
    }
}
