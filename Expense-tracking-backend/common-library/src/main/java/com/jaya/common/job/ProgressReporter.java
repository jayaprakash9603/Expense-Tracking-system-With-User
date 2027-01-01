package com.jaya.common.job;

@FunctionalInterface
public interface ProgressReporter {
    void report(int percent, String message);
}
