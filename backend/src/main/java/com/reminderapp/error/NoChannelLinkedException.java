package com.reminderapp.error;

/**
 * 422 - the reminder itself is valid, but no delivery channel is linked yet.
 * The extension turns this into the "Link WhatsApp or Discord first" banner.
 */
public class NoChannelLinkedException extends RuntimeException {

    public static final String CODE = "NO_LINKED_CHANNEL";

    public NoChannelLinkedException() {
        super("Link WhatsApp or Discord before saving a reminder.");
    }
}