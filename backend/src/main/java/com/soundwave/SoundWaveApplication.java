package com.soundwave;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class SoundWaveApplication {
    public static void main(String[] args) {
        SpringApplication.run(SoundWaveApplication.class, args);
    }
}
