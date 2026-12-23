package com.estatehub.search.exception;

public class SearchServiceUnavailableException extends RuntimeException {
    public SearchServiceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
