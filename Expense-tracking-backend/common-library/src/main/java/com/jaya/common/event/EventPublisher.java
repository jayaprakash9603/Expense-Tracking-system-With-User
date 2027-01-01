package com.jaya.common.event;

public interface EventPublisher<T> {

    void publish(T event);

    void publish(String topic, T event);

    void publish(String topic, String key, T event);
}
