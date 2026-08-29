# Frontend security

The client never renders message content as HTML and does not store backend secrets. API URLs are environment-driven. Authentication state is cleared when bootstrap fails or logout completes. The current architecture stores the access token in localStorage, which is vulnerable to an XSS token theft; a hardened deployment should migrate to short-lived memory access tokens plus refresh-token rotation in secure cookies and maintain a CSP.
