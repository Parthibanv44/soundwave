package com.soundwave.dto.request;

import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateProfileRequest {

    @Size(min = 2, max = 255, message = "Display name must be between 2 and 255 characters")
    private String displayName;

    @Size(max = 1000, message = "Bio must be less than 1000 characters")
    private String bio;

    private String avatarUrl;
}
