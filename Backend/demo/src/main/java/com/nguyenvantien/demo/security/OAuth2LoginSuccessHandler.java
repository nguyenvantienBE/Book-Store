package com.nguyenvantien.demo.security;

import com.nguyenvantien.demo.entity.Role;
import com.nguyenvantien.demo.entity.RoleName;
import com.nguyenvantien.demo.entity.User;
import com.nguyenvantien.demo.repository.RoleRepository;
import com.nguyenvantien.demo.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.HashSet;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JwtUtil jwtUtil;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        
        // Get user info from Google
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");
        String providerId = oAuth2User.getAttribute("sub");
        String provider = "google";

        log.info("OAuth2 login success - Email: {}, Name: {}", email, name);

        // Find or create user
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            log.info("Creating new user from OAuth2: {}", email);
            
            // Get USER role
            Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
                    .orElseThrow(() -> new RuntimeException("Role USER not found"));
            
            Set<Role> roles = new HashSet<>();
            roles.add(userRole);

            User newUser = User.builder()
                    .email(email)
                    .password("") // No password for OAuth2 users
                    .fullName(name)
                    .provider(provider)
                    .providerId(providerId)
                    .active(true) // OAuth2 users are active immediately
                    .roles(roles)
                    .build();
            
            return userRepository.save(newUser);
        });

        // Update user info if already exists
        if (user.getFullName() == null || !user.getFullName().equals(name)) {
            user.setFullName(name);
            user.setProvider(provider);
            user.setProviderId(providerId);
            userRepository.save(user);
        }

        // Generate JWT token
        String token = jwtUtil.generateToken(user);

        // Redirect to frontend with token
        String redirectUrl = String.format("http://localhost:5173/oauth2/redirect?token=%s", token);
        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
        
        log.info("OAuth2 login completed for user: {}", email);
    }
}
