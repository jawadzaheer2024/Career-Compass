"""Application errors. Messages here are safe to show to end users."""


class AppError(Exception):
    status_code = 500
    code = "internal_error"
    message = "Something went wrong on our side. Your answers are safe — please try again."
    retryable = True

    def __init__(self, message: str | None = None, retry_after: int | None = None):
        super().__init__(message or self.message)
        self.message = message or self.message
        self.retry_after = retry_after


class AIBusyError(AppError):
    status_code = 503
    code = "ai_busy"
    message = (
        "We're experiencing unusually high AI demand right now. Your assessment has been "
        "saved, and your answers are safe. Please try generating your career report again shortly."
    )


class AIQuotaError(AppError):
    """Every model has used up its daily/billing quota: waiting a minute will not help."""
    status_code = 503
    code = "ai_quota_exhausted"
    message = (
        "Today's free AI usage limit has been reached, so we can't create new reports right now. "
        "Your answers are saved on this device. Please come back later (the limit usually resets within 24 hours)."
    )


class AITimeoutError(AppError):
    status_code = 504
    code = "ai_timeout"
    message = "The AI took too long to respond. Your answers are saved — please try again."


class AIInvalidResponseError(AppError):
    status_code = 502
    code = "ai_invalid_response"
    message = (
        "The AI returned a report we couldn't verify, so we didn't show it. "
        "Your answers are saved — please try again."
    )


class AIAuthError(AppError):
    status_code = 502
    code = "ai_auth"
    message = (
        "The AI service key is missing, invalid or has expired, so we can't reach the AI. "
        "Your answers are saved. Please contact the site administrator to renew the key."
    )
    retryable = False


class AIAccessError(AppError):
    status_code = 502
    code = "ai_access"
    message = (
        "The AI service denied access for the configured models. Your answers are saved. "
        "Please contact the site administrator."
    )
    retryable = False


class AIUnavailableError(AppError):
    status_code = 502
    code = "ai_unavailable"
    message = "The AI service is temporarily unavailable. Your answers are saved — please try again soon."


class AIRequestError(AppError):
    status_code = 502
    code = "ai_request_rejected"
    message = "The AI service couldn't process this request. Your answers are saved — please try again."
    retryable = False
