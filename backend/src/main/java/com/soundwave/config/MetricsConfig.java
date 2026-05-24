package com.soundwave.config;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.binder.MeterBinder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.atomic.AtomicInteger;

@Configuration
@Slf4j
public class MetricsConfig {

    // Track active streams for Gauge metric
    private final AtomicInteger activeStreams = new AtomicInteger(0);

    @Bean
    public AtomicInteger activeStreamsCounter() {
        return activeStreams;
    }

    @Bean
    public MeterBinder soundWaveMetrics() {
        return registry -> {
            // Custom business counters
            Counter.builder("soundwave.songs.streamed")
                    .description("Total number of songs streamed")
                    .tag("service", "soundwave")
                    .register(registry);

            Counter.builder("soundwave.users.registered")
                    .description("Total number of users registered")
                    .tag("service", "soundwave")
                    .register(registry);

            Counter.builder("soundwave.search.queries")
                    .description("Total number of search queries performed")
                    .tag("service", "soundwave")
                    .register(registry);

            Counter.builder("soundwave.playlists.created")
                    .description("Total number of playlists created")
                    .tag("service", "soundwave")
                    .register(registry);

            Counter.builder("soundwave.songs.liked")
                    .description("Total number of song likes")
                    .tag("service", "soundwave")
                    .register(registry);

            // Gauge: currently active audio streams
            Gauge.builder("soundwave.active.streams", activeStreams, AtomicInteger::get)
                    .description("Number of currently active audio streams")
                    .tag("service", "soundwave")
                    .register(registry);

            log.info("SoundWave custom metrics registered successfully");
        };
    }
}
