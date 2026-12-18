
package com.jewelstore.config;

import com.jewelstore.security.JwtAuthenticationFilter;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Stream;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtAuthenticationFilter;

        @Value("${app.frontend.url:http://localhost:5173}")
        private String frontendUrl;

        public SecurityConfig(
                        JwtAuthenticationFilter jwtAuthenticationFilter) {

                this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {

                CorsConfiguration config = new CorsConfiguration();

                // Allow local frontend and configured production frontend
                List<String> allowedOrigins = Stream.concat(
                                Stream.of(
                                                "http://localhost:5173",
                                                "http://localhost:4173"),
                                Arrays.stream(frontendUrl.split(",")))
                                .map(String::trim)
                                .map(origin -> origin.replaceAll("/+$", ""))
                                .filter(origin -> !origin.isBlank())
                                .distinct()
                                .toList();

                config.setAllowedOrigins(allowedOrigins);

                config.setAllowedMethods(List.of(
                                "GET",
                                "POST",
                                "PUT",
                                "PATCH",
                                "DELETE",
                                "OPTIONS"));

                config.setAllowedHeaders(List.of(
                                "Authorization",
                                "Content-Type",
                                "Accept"));

                // Required for reading downloaded receipt filenames
                config.setExposedHeaders(List.of(
                                "Content-Disposition"));

                // JWT is sent through Authorization header
                config.setAllowCredentials(false);

                config.setMaxAge(3600L);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

                source.registerCorsConfiguration("/**", config);

                return source;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http) throws Exception {

                http

                                // Stateless JWT authentication
                                .csrf(csrf -> csrf.disable())

                                // Configure CORS
                                .cors(cors -> cors.configurationSource(
                                                corsConfigurationSource()))

                                .sessionManagement(session -> session.sessionCreationPolicy(
                                                SessionCreationPolicy.STATELESS))

                                .authorizeHttpRequests(auth -> auth

                                                // Allow browser preflight requests
                                                .requestMatchers(HttpMethod.OPTIONS, "/**")
                                                .permitAll()

                                                // Reject obsolete Razorpay APIs
                                                .requestMatchers("/api/payments/**")
                                                .denyAll()

                                                // Public authentication endpoints
                                                .requestMatchers("/api/auth/**")
                                                .permitAll()

                                                // Public product browsing
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/products/**")
                                                .permitAll()

                                                // Public category browsing
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/categories/**")
                                                .permitAll()

                                                // Admin order management
                                                .requestMatchers(
                                                                "/api/orders/admin",
                                                                "/api/orders/admin/**")
                                                .hasRole("ADMIN")

                                                // Admin APIs
                                                .requestMatchers("/api/admin/**")
                                                .hasRole("ADMIN")

                                                // Customer places COD order
                                                .requestMatchers(
                                                                HttpMethod.POST,
                                                                "/api/orders")
                                                .hasRole("CUSTOMER")

                                                // Customer order management
                                                .requestMatchers("/api/orders/**")
                                                .hasRole("CUSTOMER")

                                                // Admin product management
                                                .requestMatchers("/api/products/**")
                                                .hasRole("ADMIN")

                                                // Admin category management
                                                .requestMatchers("/api/categories/**")
                                                .hasRole("ADMIN")

                                                // Customer wishlist
                                                .requestMatchers("/api/wishlist/**")
                                                .hasRole("CUSTOMER")

                                                // Customer receipts
                                                .requestMatchers("/api/receipts/**")
                                                .hasRole("CUSTOMER")

                                                // Customer profile
                                                .requestMatchers("/api/profile/**")
                                                .hasRole("CUSTOMER")

                                                // Customer address book
                                                .requestMatchers("/api/addresses/**")
                                                .hasRole("CUSTOMER")

                                                // Reject unspecified endpoints by default
                                                .anyRequest()
                                                .denyAll())

                                // JWT authentication filter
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
