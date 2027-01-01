package com.jaya.common.processing;

public enum ProcessingMode {
    /**
     * Select synchronously for small requests and asynchronously for requests
     * above the configured threshold.
     */
    AUTO,
    SYNC,
    ASYNC
}
