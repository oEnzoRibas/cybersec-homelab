# CSRF Lab

A controlled laboratory environment for studying Cross-Site Request Forgery (CSRF) attacks, browser security mechanisms, session management, and CSRF mitigation techniques.

## Overview

This project demonstrates how an attacker-controlled website can induce an authenticated browser to perform unauthorized actions on another website.

The laboratory implements two transfer endpoints:

- **Vulnerable endpoint:** accepts authenticated transfer requests without validating their origin or requiring a CSRF token.
- **Protected endpoint:** requires a valid CSRF token associated with the user's session.

Both endpoints operate on the same simulated banking application and database, allowing direct comparison of their behavior.

## Architecture

The environment consists of two HTTPS servers:

| Application | Address | Purpose |
|---|---|---|
| Bank | `https://bank.test:3000` | Simulated banking application |
| Attacker | `https://attacker.test:4000` | Simulated malicious website |

## Experiments

### 1. Vulnerable CSRF

The attacker website submits a cross-origin HTML form to the bank's vulnerable transfer endpoint.

Expected behavior:

- The browser submits the cross-origin request.
- The session cookie is attached if permitted by browser cookie policies.
- The bank processes the transfer without CSRF validation.

### 2. Protected CSRF

The same attack is directed toward the protected endpoint.

Expected behavior:

- The browser submits the cross-origin form.
- The request does not contain the required CSRF token.
- The bank rejects the request with HTTP 403 Forbidden.

## Evidence

Screenshots documenting the experiments are available in the [`evidences/`](./evidences/) directory.

### Initial State

**Carlos' Authenticated Session**

![Carlos' authenticated session](./evidences/image.png)

**Carlos' Initial Balance**

![Carlos' initial balance](./evidences/carlos_initial_balance.png)

**Brenda's Initial Balance**

![Brenda's initial balance](./evidences/brenda_initial_balance.png)

### Attack Environment

**Attacker Website**

![Attacker website](./evidences/attacker_website.png)

### Attack Execution

**Attack 1 — Vulnerable Endpoint**

![Vulnerable CSRF attack](./evidences/attack1_vulnerable.png)

**Attack 2 — Protected Endpoint**

![Protected CSRF attack](./evidences/attack2_protected.png)

### Results — Five Vulnerable Attack Attempts

**Carlos' Balance After Five Successful Transfers**

![Carlos' balance after five vulnerable transfers](./evidences/carlos_balance_after_attack1.png)

**Brenda's Balance After Five Successful Transfers**

![Brenda's balance after five vulnerable transfers](./evidences/brenda_balance_after_attack1.png)

## Technologies

- Node.js
- Express.js
- express-session
- HTTPS
- JavaScript
- mkcert

## Security Concepts

- Cross-Site Request Forgery (CSRF)
- Same-Origin Policy (SOP)
- SameSite cookies
- HTTP sessions
- CSRF tokens
- Cross-origin form submissions
- Browser security mechanisms

## Disclaimer

This project is intended exclusively for educational purposes and controlled security experiments.

All attacks are performed against locally hosted applications specifically developed for this laboratory.