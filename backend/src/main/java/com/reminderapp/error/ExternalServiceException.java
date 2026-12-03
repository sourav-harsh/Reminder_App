package com.reminderapp.error;

/**
 * 502 - an upstream we do not control (Discord, the WhatsApp sidecar) rejected us.
 * {@code code} tells the UI which one and why.
 */
public class ExternalServiceException extends RuntimeException {

    private final String code;

    public ExternalServiceException(String code, String message) {
        super(message);
        this.code = code;
    }

    public ExternalServiceException(String code, String message, Throwable cause) {
        super(message, cause);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}