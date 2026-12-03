package com.rlsistemas.gestion;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

@SpringBootApplication(exclude = {UserDetailsServiceAutoConfiguration.class})
public class SistemaGestionOctaApplication {

    public static void main(String[] args) {
        SpringApplication.run(SistemaGestionOctaApplication.class, args);
    }
}
