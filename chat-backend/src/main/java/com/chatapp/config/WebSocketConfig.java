package com.chatapp.config;

import com.chatapp.security.JwtChannelInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtChannelInterceptor jwtChannelInterceptor;

    @Value("${app.websocket.allowed-origins}")
    private String allowedOriginsRaw;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        String[] origins = allowedOriginsRaw.split(",");
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns(origins)
                .withSockJS();   // transparent SockJS fallback for older browsers
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // @MessageMapping handlers are under /app
        registry.setApplicationDestinationPrefixes("/app");

        // In-memory broker serves these prefixes:
        //   /topic  – fan-out (typing indicators, presence broadcasts)
        //   /queue  – point-to-point (private messages, acks, receipts)
        registry.enableSimpleBroker("/topic", "/queue");

        // /user/queue/messages routes to the connected user's private queue
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        // Validate JWT on every STOMP CONNECT frame before it reaches any handler
        registration.interceptors(jwtChannelInterceptor);
    }
}
