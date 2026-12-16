
package com.jewelstore.config;

import com.jewelstore.security.JwtAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

@Configuration
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtAuthenticationFilter;

        public SecurityConfig(
                        JwtAuthenticationFilter jwtAuthenticationFilter) {

                this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http) throws Exception {

                http
                                // Disable CSRF for stateless JWT APIs
                                .csrf(csrf -> csrf.disable())

                                // React frontend CORS
                                .cors(cors -> cors.configurationSource(request -> {

                                        CorsConfiguration config = new CorsConfiguration();

                                        config.setAllowedOrigins(
                                                        List.of("http://localhost:5173"));

                                        config.setAllowedMethods(
                                                        List.of(
                                                                        "GET",
                                                                        "POST",
                                                                        "PUT",
                                                                        "PATCH",
                                                                        "DELETE",
                                                                        "OPTIONS"));

                                        config.setAllowedHeaders(List.of("*"));

                                        return config;
                                }))

                                // JWT authentication
                                .sessionManagement(session -> session.sessionCreationPolicy(
                                                SessionCreationPolicy.STATELESS))

                                // Endpoint permissions
                                .authorizeHttpRequests(auth -> auth

                                                // Authentication
                                                .requestMatchers("/api/auth/**")
                                                .permitAll()

                                                // Public product browsing
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/products/**")
                                                .permitAll()

                                                // Admin order management
                                                .requestMatchers(
                                                                "/api/orders/admin",
                                                                "/api/orders/admin/**")
                                                .hasRole("ADMIN")

                                                // Customer places COD order
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/orders")
                                                .hasRole("CUSTOMER")

                                                // Customer order history,
                                                // payment status and cancellation
                                                .requestMatchers("/api/orders/**")
                                                .hasRole("CUSTOMER")

                                                // Admin product management
                                                .requestMatchers("/api/products/**")
                                                .hasRole("ADMIN")

                                                // Customer wishlist
                                                .requestMatchers("/api/wishlist/**")
                                                .hasRole("CUSTOMER")

                                                // Customer receipts
                                                .requestMatchers("/api/receipts/**")
                                                .hasRole("CUSTOMER")

                                                // Reject obsolete Razorpay APIs
                                                .requestMatchers("/api/payments/**")
                                                .denyAll()

                                                // Preserve other existing routes
                                                .anyRequest()
                                                .permitAll())

                                // JWT filter
                                .addFilterBefore(
                                                jwtAuthenticationFilter,
                                                UsernamePasswordAuthenticationFilter.class);

                return http.build();
        }

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public AuthenticationManager authenticationManager(
                        AuthenticationConfiguration configuration)
                        throws Exception {

                return configuration.getAuthenticationManager();
        }
}
