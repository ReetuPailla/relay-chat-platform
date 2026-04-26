package com.chatapp.service;

import com.chatapp.dto.response.UserDTO;
import com.chatapp.exception.BadRequestException;
import com.chatapp.exception.ResourceNotFoundException;
import com.chatapp.model.Conversation;
import com.chatapp.model.User;
import com.chatapp.repository.ConversationRepository;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ConversationRepository conversationRepository;

    public UserDTO getProfile(String userId) {
        return toDTO(findOrThrow(userId));
    }

    public List<UserDTO> searchUsers(String query) {
        return userRepository.searchByUsernameOrDisplayName(query)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<UserDTO> getContacts(String userId) {
        User user = findOrThrow(userId);
        return userRepository.findByIdIn(user.getContactIds())
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public void addContact(String userId, String contactId) {
        if (userId.equals(contactId)) {
            throw new BadRequestException("Cannot add yourself as a contact");
        }
        User user    = findOrThrow(userId);
        User contact = findOrThrow(contactId); // validates target exists

        if (!user.getContactIds().contains(contactId)) {
            user.getContactIds().add(contactId);
            userRepository.save(user);
        }

        // Auto-create conversation if it doesn't exist yet
        List<String> participants = Arrays.asList(userId, contactId);
        participants.sort(null); // keep deterministic order
        conversationRepository.findByTwoParticipants(userId, contactId)
                .orElseGet(() -> conversationRepository.save(
                        Conversation.builder().participantIds(participants).build()));
    }

    public void removeContact(String userId, String contactId) {
        User user = findOrThrow(userId);
        user.getContactIds().remove(contactId);
        userRepository.save(user);
    }

    // ── Helpers ──────────────────────────────────────────────

    private User findOrThrow(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    public UserDTO toDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .displayName(user.getDisplayName())
                .avatarUrl(user.getAvatarUrl())
                .isOnline(user.isOnline())
                .lastSeen(user.getLastSeen())
                .build();
    }
}
