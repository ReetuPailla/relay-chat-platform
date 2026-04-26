package com.chatapp.repository;

import com.chatapp.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);

    // Search by username or displayName (case-insensitive)
    @Query("{ '$or': [ { 'username': { '$regex': ?0, '$options': 'i' } }, " +
                      "{ 'displayName': { '$regex': ?0, '$options': 'i' } } ] }")
    List<User> searchByUsernameOrDisplayName(String query);

    // Fetch all contacts for a user
    List<User> findByIdIn(List<String> ids);
}
