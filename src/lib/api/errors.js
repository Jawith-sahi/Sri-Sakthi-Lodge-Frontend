// Turns an ApiError into text a human should see.
//  - customers: translated, friendly, no internals (backend text only for conflict/validation)
//  - staff:     detailed backend message / validation field errors

export function getErrorMessage(error, t) {
  if (!error) return "";
  const code = error.code || "unknown";
  if ((code === "conflict" || code === "validation") && error.serverMessage) {
    return error.serverMessage;
  }
  if (typeof t === "function") {
    try {
      const translated = t(`errors.${code}`);
      if (translated && !translated.startsWith("errors.")) return translated;
    } catch {
      /* fall through */
    }
  }
  return error.message || "Something went wrong. Please try again.";
}

export function getAdminErrorMessage(error) {
  if (!error) return "";

  // If there are detailed field-specific validation errors from ASP.NET Core ProblemDetails, surface them
  if (error.fieldErrors && typeof error.fieldErrors === "object") {
    const fieldMsgs = Object.values(error.fieldErrors).filter(Boolean);
    if (fieldMsgs.length > 0) {
      return fieldMsgs.join(" ");
    }
  }

  // If serverMessage is the generic .NET ProblemDetails header, provide a friendlier fallback
  if (error.serverMessage && error.serverMessage !== "One or more validation errors occurred.") {
    return error.serverMessage;
  }

  return error.serverMessage || error.message || "Something went wrong. Please try again.";
}
