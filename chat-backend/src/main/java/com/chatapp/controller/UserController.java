package com.chatapp.controller;

import com.chatapp.dto.response.UserDTO;
import com.chatapp.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserDTO> getMe(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(userService.getProfile(principal.getUsername()));
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserDTO>> search(@RequestParam String q) {
        return ResponseEntity.ok(userService.searchUsers(q));
    }

    @GetMapping("/contacts")
    public ResponseEntity<List<UserDTO>> getContacts(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(userService.getContacts(principal.getUsername()));
    }

    @PostMapping("/contacts")
    public ResponseEntity<Map<String, String>> addContact(
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody Map<String, String> body) {
        userService.addContact(principal.getUsername(), body.get("contactId"));
        return ResponseEntity.ok(Map.of("message", "Contact added"));
    }

    @DeleteMapping("/contacts/{contactId}")
    public ResponseEntity<Map<String, String>> removeContact(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable String contactId) {
        userService.removeContact(principal.getUsername(), contactId);
        return ResponseEntity.ok(Map.of("message", "Contact removed"));
    }
}
