package com.soundwave.repository;

import com.soundwave.entity.OAuthUser;
import com.soundwave.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface OAuthUserRepository extends JpaRepository<OAuthUser, Long> {

    Optional<OAuthUser> findByProviderAndProviderUserId(String provider, String providerUserId);

    Optional<OAuthUser> findByUserAndProvider(User user, String provider);

    List<OAuthUser> findByUser(User user);

    boolean existsByProviderAndProviderUserId(String provider, String providerUserId);
}
